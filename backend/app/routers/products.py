from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query, Response
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.db.session import get_db
from app.models.product import Product, ProductImage, ProductVariant
from app.models.category import Category
from app.schemas.product import Product as ProductSchema, ProductPublic, ProductCreate, ProductUpdate
from app.routers.deps import active_editor

router = APIRouter(prefix="/products", tags=["products"])

def _filtered_products(db: Session, search: Optional[str], category_slug: Optional[str],
                       featured: Optional[bool], active_only: bool):
    query = db.query(Product)

    if active_only:
        query = query.filter(Product.is_active == True)

    if featured is not None:
        query = query.filter(Product.is_featured == featured)
        
    if category_slug:
        category = db.query(Category).filter(Category.slug == category_slug).first()
        if category:
            query = query.filter(Product.category_id == category.id)
            
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(
                Product.name.ilike(search_filter),
                Product.description.ilike(search_filter),
                Product.short_description.ilike(search_filter),
                Product.sku.ilike(search_filter),
                Product.brand.ilike(search_filter)
            )
        )
    return query


@router.get("/", response_model=List[ProductPublic])
def read_products(
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    search: Optional[str] = Query(None, max_length=100),
    category_slug: Optional[str] = None,
    featured: Optional[bool] = None,
) -> Any:
    """Retrieve active products with optional filters (public)."""
    return _filtered_products(db, search, category_slug, featured, True).offset(skip).limit(limit).all()


@router.get("/admin/all", response_model=List[ProductSchema])
def read_products_admin(
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000),
    search: Optional[str] = Query(None, max_length=100),
    category_slug: Optional[str] = None,
    current_user: Any = Depends(active_editor),
) -> Any:
    """All products including inactive ones and purchase prices (back-office)."""
    return _filtered_products(db, search, category_slug, None, False).offset(skip).limit(limit).all()

@router.get("/featured", response_model=List[ProductPublic])
def read_featured_products(db: Session = Depends(get_db), limit: int = Query(8, ge=1, le=50)) -> Any:
    """
    Retrieve featured products (public).
    """
    return db.query(Product).filter(Product.is_active == True, Product.is_featured == True).limit(limit).all()

@router.get("/search-instant")
def instant_search(
    q: str = Query("", min_length=1, max_length=100),
    db: Session = Depends(get_db)
):
    """
    Lightweight query for instant dropdown search.
    """
    search_filter = f"%{q}%"
    products = db.query(Product.id, Product.name, Product.slug, Product.price, Product.currency).filter(
        Product.is_active == True,
        Product.name.ilike(search_filter)
    ).limit(5).all()
    return [{"id": p.id, "name": p.name, "slug": p.slug, "price": p.price, "currency": p.currency, "type": "product"} for p in products]

@router.get("/{slug}", response_model=ProductPublic)
def read_product_by_slug(
    slug: str,
    db: Session = Depends(get_db)
) -> Any:
    """
    Get detailed active product by slug (public).
    """
    product = db.query(Product).filter(Product.slug == slug, Product.is_active == True).first()
    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )
    return product

@router.post("/", response_model=ProductSchema, status_code=status.HTTP_201_CREATED)
def create_product(
    *,
    db: Session = Depends(get_db),
    product_in: ProductCreate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Create a new product with images and variants (admin/editor).
    """
    existing = db.query(Product).filter(Product.slug == product_in.slug).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="A product with this slug already exists.",
        )
        
    # Extract images and variants from schema
    images_data = product_in.images
    variants_data = product_in.variants
    
    # Create product core
    product_data = product_in.model_dump(exclude={"images", "variants"})
    product = Product(**product_data)
    db.add(product)
    db.commit()
    db.refresh(product)
    
    # Add images
    if images_data:
        for img_data in images_data:
            img = ProductImage(product_id=product.id, **img_data.model_dump())
            db.add(img)
            
    # Add variants
    if variants_data:
        for var_data in variants_data:
            var = ProductVariant(product_id=product.id, **var_data.model_dump())
            db.add(var)
            
    db.commit()
    db.refresh(product)
    return product

@router.put("/{product_id}", response_model=ProductSchema)
def update_product(
    *,
    db: Session = Depends(get_db),
    product_id: int,
    product_in: ProductUpdate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Update basic product info (admin/editor).
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )
    update_data = product_in.model_dump(exclude_unset=True)
    images_data = update_data.pop("images", None)

    new_slug = update_data.get("slug")
    if new_slug and db.query(Product).filter(Product.slug == new_slug, Product.id != product_id).first():
        raise HTTPException(status_code=400, detail="A product with this slug already exists.")

    for field, value in update_data.items():
        if field != "variants":
            setattr(product, field, value)

    if images_data is not None:
        db.query(ProductImage).filter(ProductImage.product_id == product.id).delete()
        for img_data in images_data:
            img = ProductImage(product_id=product.id, **img_data)
            db.add(img)

    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def delete_product(
    *,
    db: Session = Depends(get_db),
    product_id: int,
    current_user: Any = Depends(active_editor)
):
    """
    Delete a product (admin/editor).
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )
    db.delete(product)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
