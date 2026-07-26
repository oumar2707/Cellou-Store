from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.db.session import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="RESTRICT"), nullable=False)
    name = Column(String, nullable=False)
    slug = Column(String, nullable=False, unique=True, index=True)
    description = Column(String, nullable=True)
    short_description = Column(String, nullable=True)
    price = Column(Float, nullable=False)
    compare_at_price = Column(Float, nullable=True)
    currency = Column(String, default="GNF")
    stock_quantity = Column(Integer, default=0)
    sku = Column(String, nullable=True, unique=True, index=True)
    brand = Column(String, nullable=True)
    cost_price = Column(Float, nullable=True) # Purchase cost price for margin calculation
    min_stock_alert = Column(Integer, default=5) # Low stock alert threshold
    brand_id = Column(Integer, ForeignKey("brands.id", ondelete="SET NULL"), nullable=True)
    is_featured = Column(Boolean, default=False)
    is_new = Column(Boolean, default=True)
    is_active = Column(Boolean, default=True)
    meta_title = Column(String, nullable=True)
    meta_description = Column(String, nullable=True)

    # Relationships
    category = relationship("Category", back_populates="products")
    brand_rel = relationship("Brand", back_populates="products")
    images = relationship("ProductImage", back_populates="product", cascade="all, delete-orphan", order_by="ProductImage.position")
    variants = relationship("ProductVariant", back_populates="product", cascade="all, delete-orphan")
    promotions = relationship("Promotion", back_populates="product")
    quote_requests = relationship("QuoteRequest", back_populates="product")


class ProductImage(Base):
    __tablename__ = "product_images"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    url = Column(String, nullable=False)
    alt_text = Column(String, nullable=True)
    position = Column(Integer, default=0)

    # Relationships
    product = relationship("Product", back_populates="images")


class ProductVariant(Base):
    __tablename__ = "product_variants"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    attribute_name = Column(String, nullable=False)  # e.g., "Couleur", "Stockage"
    value = Column(String, nullable=False)           # e.g., "Noir", "128 Go"
    price_modifier = Column(Float, default=0.0)      # Added or subtracted price
    stock = Column(Integer, default=0)

    # Relationships
    product = relationship("Product", back_populates="variants")
