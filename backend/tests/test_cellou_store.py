"""Tests des fonctionnalités ajoutées ou corrigées pour Cellou Store."""
from datetime import datetime, timedelta

from app.core.config import normalize_database_url
from app.models.banner import Banner
from app.models.review import Review
from app.models.setting import SiteSetting
from tests.conftest import make_product, make_user, login

API = "/api/v1"


def test_public_reviews_only_approved(client, db):
    p = make_product(db)
    db.add_all([
        Review(product_id=p.id, client_name="Aïssatou", rating=5, comment="Très bon téléphone", is_approved=True),
        Review(product_id=p.id, client_name="Spam", rating=1, comment="pub", is_approved=False),
    ])
    db.commit()
    r = client.get(f"{API}/reviews/product/{p.id}")
    assert r.status_code == 200
    assert [x["client_name"] for x in r.json()] == ["Aïssatou"]
    # Un avis déposé reste en attente de modération
    client.post(f"{API}/reviews/", json={"product_id": p.id, "client_name": "Mamadou", "rating": 4, "comment": "Bien"})
    assert len(client.get(f"{API}/reviews/product/{p.id}").json()) == 1


def test_public_banners_hide_inactive_and_expired(client, db):
    now = datetime.now()
    db.add_all([
        Banner(title="Visible", image_url="https://x/1.jpg", is_active=True),
        Banner(title="Inactive", image_url="https://x/2.jpg", is_active=False),
        Banner(title="Expirée", image_url="https://x/3.jpg", is_active=True, end_date=now - timedelta(days=1)),
    ])
    db.commit()
    assert [b["title"] for b in client.get(f"{API}/banners/").json()] == ["Visible"]
    assert client.get(f"{API}/banners/all").status_code == 401
    make_user(db, "ed@test.com", role="editor")
    assert len(client.get(f"{API}/banners/all", headers=login(client, "ed@test.com")).json()) == 3


def test_order_number_uses_store_prefix(client, db):
    p = make_product(db)
    r = client.post(f"{API}/orders/", json={
        "customer_name": "Client", "customer_email": "c@test.com", "customer_phone": "620000000",
        "items": [{"product_id": p.id, "quantity": 1}],
    })
    assert r.json()["order_number"].startswith("CS-")


def test_chatbot_uses_admin_settings(client, db):
    db.add(SiteSetting(key="store_hours", value="Tous les jours de 8h à 21h"))
    db.commit()
    reply = client.post(f"{API}/assistant/query", json={"message": "Quels sont vos horaires ?"}).json()["reply"]
    assert "Tous les jours de 8h à 21h" in reply
    assert "OraBank" in reply
    # « Livrez-vous à Labé ? » parle de livraison, pas seulement de l'adresse
    reply = client.post(f"{API}/assistant/query", json={"message": "Livrez-vous à Labé ?"}).json()["reply"]
    assert "Livraison" in reply


def test_normalize_database_url_for_neon():
    neon = normalize_database_url("postgresql://u:p@ep-abc.eu-central-1.aws.neon.tech/neondb")
    assert neon.startswith("postgresql+psycopg://") and "sslmode=require" in neon
    heroku_style = normalize_database_url("postgres://u:p@host.example.com:5432/db")
    assert heroku_style.startswith("postgresql+psycopg://") and "sslmode=require" in heroku_style
    # Une option déjà présente est conservée, et le local n'impose pas SSL
    kept = normalize_database_url("postgresql://u:p@ep-x.neon.tech/db?sslmode=verify-full&channel_binding=require")
    assert "sslmode=verify-full" in kept and "channel_binding=require" in kept
    assert "sslmode" not in normalize_database_url("postgresql://u:p@localhost:5432/db")
    # Les autres bases ne sont pas modifiées
    assert normalize_database_url("sqlite:///C:/tmp/demo.db") == "sqlite:///C:/tmp/demo.db"


def test_seed_extra_products_is_idempotent(db):
    import sys, os
    sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
    from seed_extra import seed_extra_products, EXTRA_PRODUCTS, SHOP_PRODUCTS
    from app.models.product import Product
    existing = make_product(db, name="Produit existant", slug="produit-existant", price=123_000)
    first = seed_extra_products(db, {})
    assert first == len(EXTRA_PRODUCTS) + len(SHOP_PRODUCTS)
    assert seed_extra_products(db, {}) == 0  # rien n'est ajouté deux fois
    db.refresh(existing)
    assert existing.price == 123_000  # le catalogue existant n'est pas modifié
    watch = db.query(Product).filter(Product.slug == "montre-connectee-sport-noire").one()
    assert watch.category.slug == "montres" and watch.images[0].url.startswith("https://images.unsplash.com/")
