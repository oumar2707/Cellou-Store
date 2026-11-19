from pydantic import BaseModel, Field
from typing import Optional, List

# Product Image Schemas
class ProductImageBase(BaseModel):
    url: str
    alt_text: Optional[str] = None
    position: Optional[int] = 0

class ProductImageCreate(ProductImageBase):
    pass

class ProductImage(ProductImageBase):
    id: int
    product_id: int

    class Config:
        from_attributes = True

# Product Variant Schemas
class ProductVariantBase(BaseModel):
    attribute_name: str
    value: str
    price_modifier: Optional[float] = 0.0
    stock: Optional[int] = 0

class ProductVariantCreate(ProductVariantBase):
    pass

class ProductVariant(ProductVariantBase):
    id: int
    product_id: int

    class Config:
        from_attributes = True

# Product Core Schemas
class ProductBase(BaseModel):
    category_id: int
    name: str
    slug: str
    description: Optional[str] = None
    short_description: Optional[str] = None
    price: float = Field(ge=0)
    compare_at_price: Optional[float] = None
    cost_price: Optional[float] = None
    currency: Optional[str] = "GNF"
    stock_quantity: Optional[int] = Field(default=0, ge=0)
    min_stock_alert: Optional[int] = 5
    sku: Optional[str] = None
    brand: Optional[str] = None
    brand_id: Optional[int] = None
    is_featured: Optional[bool] = False
    is_new: Optional[bool] = True
    is_active: Optional[bool] = True
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None

class ProductCreate(ProductBase):
    images: Optional[List[ProductImageCreate]] = []
    variants: Optional[List[ProductVariantCreate]] = []

class ProductUpdate(BaseModel):
    category_id: Optional[int] = None
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    price: Optional[float] = Field(default=None, ge=0)
    compare_at_price: Optional[float] = None
    cost_price: Optional[float] = None
    currency: Optional[str] = None
    stock_quantity: Optional[int] = Field(default=None, ge=0)
    min_stock_alert: Optional[int] = None
    sku: Optional[str] = None
    brand: Optional[str] = None
    brand_id: Optional[int] = None
    is_featured: Optional[bool] = None
    is_new: Optional[bool] = None
    is_active: Optional[bool] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    images: Optional[List[ProductImageCreate]] = None


class ProductInDBBase(ProductBase):
    id: int

    class Config:
        from_attributes = True

from app.schemas.category import Category as CategorySchema

# Full detailed product output with nested images and variants
class Product(ProductInDBBase):
    images: List[ProductImage] = []
    variants: List[ProductVariant] = []
    category: Optional[CategorySchema] = None



class ProductPublic(Product):
    """Version publique : le prix d'achat et le seuil d'alerte ne sont jamais exposés."""
    cost_price: Optional[float] = Field(default=None, exclude=True)
    min_stock_alert: Optional[int] = Field(default=None, exclude=True)
