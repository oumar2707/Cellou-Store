from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.models.customer import Customer
from app.models.order import Order, OrderItem
from app.models.product import Product, ProductVariant
from app.models.account import CustomerAddress, WishlistItem, CartItem
from app.schemas.account import (
    CustomerProfileUpdate,
    CustomerAddressCreate,
    CustomerAddressUpdate,
    CustomerAddressOut,
    WishlistItemCreate,
    WishlistItemOut,
    CartItemCreate,
    CartItemUpdate,
    CartItemOut,
)
from app.routers.deps import get_current_user, get_current_customer
from app.core import security

router = APIRouter(prefix="/account", tags=["account"])

# --------------------------------------------------------------------------
# PROFIL CLIENT
# --------------------------------------------------------------------------
@router.get("/me")
def get_my_account(
    customer: Customer = Depends(get_current_customer),
    current_user: User = Depends(get_current_user)
) -> Any:
    name_parts = (customer.full_name or "").split(" ", 1)
    first_name = name_parts[0] if name_parts else ""
    last_name = name_parts[1] if len(name_parts) > 1 else ""

    return {
        "id": customer.id,
        "user_id": current_user.id,
        "full_name": customer.full_name,
        "first_name": first_name,
        "last_name": last_name,
        "email": customer.email,
        "phone": customer.phone,
        "address": customer.address,
        "city": customer.city,
        "avatar_url": customer.avatar_url,
        "role": current_user.role,
        "created_at": customer.created_at
    }

@router.put("/me")
def update_my_account(
    data: CustomerProfileUpdate,
    customer: Customer = Depends(get_current_customer),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    # Handle password change if requested
    if data.new_password:
        if not data.current_password or not security.verify_password(data.current_password, current_user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Le mot de passe actuel est incorrect."
            )
        current_user.hashed_password = security.get_password_hash(data.new_password)

    # Handle email change
    if data.email and data.email != current_user.email:
        existing = db.query(User).filter(User.email == data.email).first()
        if existing and existing.id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Un compte avec cet email existe déjà."
            )
        current_user.email = data.email
        customer.email = data.email

    if data.full_name:
        current_user.full_name = data.full_name
        customer.full_name = data.full_name
    if data.phone is not None:
        customer.phone = data.phone
    if data.address is not None:
        customer.address = data.address
    if data.city is not None:
        customer.city = data.city
    if data.avatar_url is not None:
        customer.avatar_url = data.avatar_url

    db.commit()
    db.refresh(customer)

    return get_my_account(customer=customer, current_user=current_user)


# --------------------------------------------------------------------------
# ADRESSES DU CLIENT
# --------------------------------------------------------------------------
@router.get("/addresses", response_model=List[CustomerAddressOut])
def list_addresses(
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    return db.query(CustomerAddress).filter(CustomerAddress.customer_id == customer.id).order_by(CustomerAddress.is_default.desc(), CustomerAddress.created_at.desc()).all()

@router.post("/addresses", response_model=CustomerAddressOut)
def create_address(
    address_in: CustomerAddressCreate,
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    # If first address or marked default, un-default others
    if address_in.is_default:
        db.query(CustomerAddress).filter(CustomerAddress.customer_id == customer.id).update({"is_default": False})
    
    # If no other addresses exist, set this one as default automatically
    existing_count = db.query(CustomerAddress).filter(CustomerAddress.customer_id == customer.id).count()
    is_default = address_in.is_default or (existing_count == 0)

    addr = CustomerAddress(
        customer_id=customer.id,
        title=address_in.title,
        full_name=address_in.full_name,
        phone=address_in.phone,
        address=address_in.address,
        city=address_in.city,
        is_default=is_default
    )
    db.add(addr)
    db.commit()
    db.refresh(addr)
    return addr

@router.put("/addresses/{address_id}", response_model=CustomerAddressOut)
def update_address(
    address_id: int,
    address_in: CustomerAddressUpdate,
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    addr = db.query(CustomerAddress).filter(CustomerAddress.id == address_id, CustomerAddress.customer_id == customer.id).first()
    if not addr:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Adresse introuvable.")

    if address_in.is_default:
        db.query(CustomerAddress).filter(CustomerAddress.customer_id == customer.id).update({"is_default": False})

    for field, val in address_in.dict(exclude_unset=True).items():
        setattr(addr, field, val)

    db.commit()
    db.refresh(addr)
    return addr

@router.delete("/addresses/{address_id}")
def delete_address(
    address_id: int,
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    addr = db.query(CustomerAddress).filter(CustomerAddress.id == address_id, CustomerAddress.customer_id == customer.id).first()
    if not addr:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Adresse introuvable.")
    
    db.delete(addr)
    db.commit()
    return {"message": "Adresse supprimée avec succès."}

@router.put("/addresses/{address_id}/default", response_model=CustomerAddressOut)
def set_default_address(
    address_id: int,
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    addr = db.query(CustomerAddress).filter(CustomerAddress.id == address_id, CustomerAddress.customer_id == customer.id).first()
    if not addr:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Adresse introuvable.")

    db.query(CustomerAddress).filter(CustomerAddress.customer_id == customer.id).update({"is_default": False})
    addr.is_default = True
    db.commit()
    db.refresh(addr)
    return addr


# --------------------------------------------------------------------------
# FAVORIS / WISHLIST
# --------------------------------------------------------------------------
@router.get("/wishlist")
def list_wishlist(
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    items = db.query(WishlistItem).filter(WishlistItem.customer_id == customer.id).all()
    result = []
    for item in items:
        prod = db.query(Product).filter(Product.id == item.product_id).first()
        if prod:
            images = prod.images if hasattr(prod, 'images') else []
            img_url = images[0].image_url if images else None
            result.append({
                "id": item.id,
                "product_id": prod.id,
                "created_at": item.created_at,
                "product": {
                    "id": prod.id,
                    "name": prod.name,
                    "slug": prod.slug,
                    "price": prod.price,
                    "currency": prod.currency,
                    "brand": prod.brand,
                    "stock": prod.stock,
                    "image_url": img_url
                }
            })
    return result

@router.post("/wishlist")
def add_to_wishlist(
    item_in: WishlistItemCreate,
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    prod = db.query(Product).filter(Product.id == item_in.product_id).first()
    if not prod:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produit non trouvé.")

    existing = db.query(WishlistItem).filter(
        WishlistItem.customer_id == customer.id,
        WishlistItem.product_id == item_in.product_id
    ).first()
    if existing:
        return {"message": "Produit déjà dans vos favoris.", "id": existing.id}

    item = WishlistItem(customer_id=customer.id, product_id=item_in.product_id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"message": "Produit ajouté aux favoris.", "id": item.id}

@router.delete("/wishlist/{product_id}")
def remove_from_wishlist(
    product_id: int,
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    item = db.query(WishlistItem).filter(
        WishlistItem.customer_id == customer.id,
        WishlistItem.product_id == product_id
    ).first()
    if item:
        db.delete(item)
        db.commit()
    return {"message": "Produit retiré des favoris."}


# --------------------------------------------------------------------------
# PANIER CLIENT
# --------------------------------------------------------------------------
@router.get("/cart")
def get_cart(
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    items = db.query(CartItem).filter(CartItem.customer_id == customer.id).all()
    result = []
    for item in items:
        prod = db.query(Product).filter(Product.id == item.product_id).first()
        variant = db.query(ProductVariant).filter(ProductVariant.id == item.variant_id).first() if item.variant_id else None
        if prod:
            images = prod.images if hasattr(prod, 'images') else []
            img_url = images[0].image_url if images else None
            price = prod.price + (variant.price_modifier if variant else 0)
            result.append({
                "id": item.id,
                "product_id": prod.id,
                "variant_id": item.variant_id,
                "quantity": item.quantity,
                "product": {
                    "id": prod.id,
                    "name": prod.name,
                    "slug": prod.slug,
                    "price": price,
                    "unit_price": price,
                    "currency": prod.currency,
                    "brand": prod.brand,
                    "image_url": img_url
                },
                "variant": {
                    "id": variant.id,
                    "name": variant.name,
                    "sku": variant.sku
                } if variant else None
            })
    return result

@router.post("/cart")
def add_to_cart(
    item_in: CartItemCreate,
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    existing = db.query(CartItem).filter(
        CartItem.customer_id == customer.id,
        CartItem.product_id == item_in.product_id,
        CartItem.variant_id == item_in.variant_id
    ).first()

    if existing:
        existing.quantity += item_in.quantity
        db.commit()
        db.refresh(existing)
        return {"message": "Quantité mise à jour dans le panier.", "id": existing.id}

    item = CartItem(
        customer_id=customer.id,
        product_id=item_in.product_id,
        variant_id=item_in.variant_id,
        quantity=item_in.quantity
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"message": "Produit ajouté au panier.", "id": item.id}

@router.put("/cart/{item_id}")
def update_cart_item(
    item_id: int,
    data: CartItemUpdate,
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.customer_id == customer.id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article introuvable.")

    if data.quantity <= 0:
        db.delete(item)
    else:
        item.quantity = data.quantity
    db.commit()
    return {"message": "Panier mis à jour."}

@router.delete("/cart/{item_id}")
def delete_cart_item(
    item_id: int,
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.customer_id == customer.id).first()
    if item:
        db.delete(item)
        db.commit()
    return {"message": "Article retiré du panier."}

@router.delete("/cart")
def clear_cart(
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    db.query(CartItem).filter(CartItem.customer_id == customer.id).delete()
    db.commit()
    return {"message": "Panier vidé."}


# --------------------------------------------------------------------------
# COMMANDES DU CLIENT
# --------------------------------------------------------------------------
@router.get("/orders")
def get_customer_orders(
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    orders = db.query(Order).filter(Order.customer_id == customer.id).order_by(Order.created_at.desc()).all()
    result = []

    status_labels = {
        "en_attente": "En attente",
        "confirmee": "Confirmée",
        "en_preparation": "En préparation",
        "expediee": "Expédiée",
        "livree": "Livrée",
        "annulee": "Annulée"
    }

    for ord in orders:
        items_count = sum(item.quantity for item in ord.items)
        items_detail = []
        for it in ord.items:
            items_detail.append({
                "id": it.id,
                "product_id": it.product_id,
                "product_name": it.product_name,
                "quantity": it.quantity,
                "unit_price": it.unit_price,
                "subtotal": it.subtotal
            })

        result.append({
            "id": ord.id,
            "order_number": ord.order_number,
            "total_amount": ord.total_amount,
            "discount_amount": ord.discount_amount,
            "status": ord.status,
            "status_label": status_labels.get(ord.status, ord.status),
            "payment_method": ord.payment_method,
            "payment_status": ord.payment_status,
            "shipping_address": ord.shipping_address,
            "items_count": items_count,
            "items": items_detail,
            "created_at": ord.created_at,
            "updated_at": ord.updated_at
        })
    return result

@router.get("/orders/{order_id}")
def get_customer_order_detail(
    order_id: int,
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db)
) -> Any:
    ord = db.query(Order).filter(Order.id == order_id, Order.customer_id == customer.id).first()
    if not ord:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Commande introuvable.")

    status_labels = {
        "en_attente": "En attente",
        "confirmee": "Confirmée",
        "en_preparation": "En préparation",
        "expediee": "Expédiée",
        "livree": "Livrée",
        "annulee": "Annulée"
    }

    items_detail = []
    for it in ord.items:
        items_detail.append({
            "id": it.id,
            "product_id": it.product_id,
            "product_name": it.product_name,
            "quantity": it.quantity,
            "unit_price": it.unit_price,
            "subtotal": it.subtotal
        })

    return {
        "id": ord.id,
        "order_number": ord.order_number,
        "total_amount": ord.total_amount,
        "discount_amount": ord.discount_amount,
        "status": ord.status,
        "status_label": status_labels.get(ord.status, ord.status),
        "payment_method": ord.payment_method,
        "payment_status": ord.payment_status,
        "shipping_address": ord.shipping_address,
        "items": items_detail,
        "created_at": ord.created_at,
        "updated_at": ord.updated_at
    }
