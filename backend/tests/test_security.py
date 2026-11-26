"""Tests de non-régression des failles corrigées."""
import re

from app.core import security
from app.models.account import PasswordResetToken
from app.models.coupon import Coupon
from app.models.customer import Customer
from app.models.order import Order
from app.models.product import Product, ProductImage, ProductVariant
from tests.conftest import make_user, login, make_product

API = "/api/v1"


# ---------------------------------------------------------------- mot de passe oublié
def test_forgot_password_never_returns_token(client, db, emails):
    make_user(db, "admin@test.com", role="super_admin")
    r = client.post(f"{API}/auth/forgot-password", json={"email": "admin@test.com"})
    assert r.status_code == 200
    assert "reset_token" not in r.json()
    # Même réponse pour un e-mail inconnu (pas d'énumération)
    r2 = client.post(f"{API}/auth/forgot-password", json={"email": "inconnu@test.com"})
    assert r2.json()["message"] == r.json()["message"]
    # Le lien part par e-mail, et seule l'empreinte est stockée en base
    assert len(emails) == 1 and emails[0]["to"] == "admin@test.com"
    raw = re.search(r"token=([\w\-]+)", emails[0]["html"]).group(1)
    stored = db.query(PasswordResetToken).one()
    assert stored.token != raw and stored.token == security.hash_token(raw)


def test_reset_password_flow_and_single_use(client, db, emails):
    make_user(db, "client@test.com")
    client.post(f"{API}/auth/forgot-password", json={"email": "client@test.com"})
    raw = re.search(r"token=([\w\-]+)", emails[0]["html"]).group(1)
    r = client.post(f"{API}/auth/reset-password", json={"token": raw, "new_password": "NouveauMdp456"})
    assert r.status_code == 200
    login(client, "client@test.com", "NouveauMdp456")
    again = client.post(f"{API}/auth/reset-password", json={"token": raw, "new_password": "Autre789xyz"})
    assert again.status_code == 400


def test_password_min_length(client, emails):
    r = client.post(f"{API}/auth/register", json={
        "email": "a@test.com", "password": "court", "full_name": "Client A"})
    assert r.status_code == 422


# ---------------------------------------------------------------- commandes
def test_order_ignores_client_prices_and_payment_status(client, db):
    p = make_product(db, price=1_000_000, stock=5)
    r = client.post(f"{API}/orders/", json={
        "customer_name": "Invité", "customer_email": "guest@test.com", "customer_phone": "620000000",
        "total_amount": 1, "payment_status": "paye", "status": "livree",
        "items": [{"product_id": p.id, "quantity": 2, "unit_price": 1, "subtotal": 1}],
    })
    assert r.status_code == 201, r.text
    data = r.json()
    assert data["total_amount"] == 2_000_000
    assert data["payment_status"] == "non_paye"
    assert data["status"] == "en_attente"
    assert data["items"][0]["unit_price"] == 1_000_000
    db.expire_all()
    assert db.get(Product, p.id).stock_quantity == 3


def test_order_rejects_insufficient_stock(client, db):
    p = make_product(db, stock=1)
    r = client.post(f"{API}/orders/", json={
        "customer_name": "Invité", "customer_email": "g@test.com", "customer_phone": "620000000",
        "items": [{"product_id": p.id, "quantity": 2}],
    })
    assert r.status_code == 400
    assert "Stock insuffisant" in r.json()["detail"]


def test_order_variant_price_and_coupon_server_side(client, db):
    p = make_product(db, price=1_000_000, stock=10)
    v = ProductVariant(product_id=p.id, attribute_name="Stockage", value="512 Go", price_modifier=200_000)
    db.add(v)
    db.add(Coupon(code="AOD10", discount_type="percent", discount_value=10, is_active=True, max_uses=1))
    db.commit()
    body = {
        "customer_name": "Invité", "customer_email": "c@test.com", "customer_phone": "620000000",
        "coupon_code": "aod10", "discount_amount": 999_999_999,
        "items": [{"product_id": p.id, "variant_id": v.id, "quantity": 1}],
    }
    r = client.post(f"{API}/orders/", json=body)
    assert r.status_code == 201, r.text
    assert r.json()["discount_amount"] == 120_000
    assert r.json()["total_amount"] == 1_080_000
    # max_uses = 1 : deuxième utilisation refusée
    body["customer_email"] = "d@test.com"
    assert client.post(f"{API}/orders/", json=body).status_code == 400


def test_guest_cannot_order_on_registered_account(client, db):
    user = make_user(db, "inscrit@test.com")
    db.add(Customer(full_name="Inscrit", email="inscrit@test.com", user_id=user.id))
    db.commit()
    p = make_product(db)
    r = client.post(f"{API}/orders/", json={
        "customer_name": "X", "customer_email": "inscrit@test.com", "customer_phone": "620000000",
        "items": [{"product_id": p.id, "quantity": 1}],
    })
    assert r.status_code == 409


def test_cancel_order_restocks(client, db):
    p = make_product(db, stock=5)
    r = client.post(f"{API}/orders/", json={
        "customer_name": "Invité", "customer_email": "g@test.com", "customer_phone": "620000000",
        "items": [{"product_id": p.id, "quantity": 2}],
    })
    order_id = r.json()["id"]
    make_user(db, "gest@test.com", role="gestionnaire")
    h = login(client, "gest@test.com")
    assert client.put(f"{API}/orders/{order_id}/status", json={"status": "annulee"}, headers=h).status_code == 200
    db.expire_all()
    assert db.get(Product, p.id).stock_quantity == 5


def test_coupon_validate_endpoint(client, db):
    db.add(Coupon(code="WELCOME50", discount_type="fixed", discount_value=50_000,
                  min_order_amount=500_000, is_active=True))
    db.commit()
    ok = client.get(f"{API}/coupons/validate", params={"code": "welcome50", "amount": 600_000})
    assert ok.status_code == 200 and ok.json()["discount_amount"] == 50_000
    too_small = client.get(f"{API}/coupons/validate", params={"code": "WELCOME50", "amount": 100_000})
    assert too_small.status_code == 400
    assert client.get(f"{API}/coupons/validate", params={"code": "NOPE"}).status_code == 400


# ---------------------------------------------------------------- blog / XSS
def test_customer_cannot_create_blog_post(client, db):
    make_user(db, "client@test.com")
    h = login(client, "client@test.com")
    r = client.post(f"{API}/blog/posts", headers=h, json={
        "category_id": 1, "title": "x", "slug": "x", "content": "x", "is_published": True})
    assert r.status_code == 403


def test_blog_content_is_sanitized_and_drafts_hidden(client, db):
    from app.models.blog import BlogCategory
    db.add(BlogCategory(name="Actu", slug="actu"))
    db.commit()
    make_user(db, "editor@test.com", role="editor")
    h = login(client, "editor@test.com")
    evil = '<p>Bonjour</p><script>alert(1)</script><img src="x" onerror="alert(2)">'
    r = client.post(f"{API}/blog/posts", headers=h, json={
        "category_id": 1, "title": "T", "slug": "t", "content": evil, "is_published": False})
    assert r.status_code == 201, r.text
    content = r.json()["content"]
    assert "<script" not in content and "onerror" not in content and "<p>Bonjour</p>" in content
    assert "email" not in (r.json().get("author") or {})
    assert client.get(f"{API}/blog/posts/t").status_code == 404  # brouillon non public


# ---------------------------------------------------------------- inscription / e-mail
def test_register_does_not_hijack_guest_history(client, db, emails):
    p = make_product(db)
    client.post(f"{API}/orders/", json={
        "customer_name": "Victime", "customer_email": "victime@test.com", "customer_phone": "620000000",
        "items": [{"product_id": p.id, "quantity": 1}],
    })
    r = client.post(f"{API}/auth/register", json={
        "email": "victime@test.com", "password": "Attaquant123", "full_name": "Attaquant"})
    assert r.status_code == 200
    h = {"Authorization": f"Bearer {r.json()['access_token']}"}
    # Tant que l'e-mail n'est pas confirmé, l'historique de l'invité reste inaccessible
    assert client.get(f"{API}/account/orders", headers=h).status_code == 403
    assert client.get(f"{API}/leads/my-requests", headers=h).json()["quotes"] == []

    # Après confirmation (preuve de possession de la boîte mail), l'historique est rattaché
    token = re.search(r"token=([\w\-\.]+)", emails[-1]["html"]).group(1)
    assert client.post(f"{API}/auth/verify-email", json={"token": token}).status_code == 200
    orders = client.get(f"{API}/account/orders", headers=h)
    assert orders.status_code == 200 and len(orders.json()) == 1


def test_verification_token_is_not_an_access_token(client, db):
    make_user(db, "x@test.com")
    t = security.create_email_verification_token("x@test.com")
    assert client.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {t}"}).status_code == 401


# ---------------------------------------------------------------- produits / données sensibles
def test_public_products_hide_cost_price(client, db):
    p = make_product(db, cost=700_000)
    inactive = make_product(db, name="Caché", slug="cache")
    inactive.is_active = False
    db.commit()
    lst = client.get(f"{API}/products/").json()
    assert all("cost_price" not in item for item in lst)
    assert [i["slug"] for i in lst] == ["iphone-test"]
    assert "cost_price" not in client.get(f"{API}/products/{p.slug}").json()
    assert client.get(f"{API}/products/cache").status_code == 404
    # L'admin voit tout, prix d'achat compris
    make_user(db, "ed@test.com", role="editor")
    admin = client.get(f"{API}/products/admin/all", headers=login(client, "ed@test.com")).json()
    assert len(admin) == 2 and admin[0]["cost_price"] == 700_000


# ---------------------------------------------------------------- panier / favoris
def test_cart_and_wishlist_with_images_and_variants(client, db):
    p = make_product(db)
    db.add(ProductImage(product_id=p.id, url="https://img/1.jpg", position=0))
    v = ProductVariant(product_id=p.id, attribute_name="Couleur", value="Noir", price_modifier=50_000)
    db.add(v)
    db.commit()
    make_user(db, "c@test.com")
    h = login(client, "c@test.com")
    assert client.post(f"{API}/account/cart", headers=h,
                       json={"product_id": p.id, "variant_id": v.id, "quantity": 1}).status_code == 200
    cart = client.get(f"{API}/account/cart", headers=h)
    assert cart.status_code == 200, cart.text
    item = cart.json()[0]
    assert item["product"]["image_url"] == "https://img/1.jpg"
    assert item["product"]["price"] == 1_050_000
    assert item["variant"]["name"] == "Couleur : Noir"
    assert client.post(f"{API}/account/wishlist", headers=h, json={"product_id": p.id}).status_code == 200
    wl = client.get(f"{API}/account/wishlist", headers=h)
    assert wl.status_code == 200 and wl.json()[0]["product"]["stock_quantity"] == 5
    bad = client.post(f"{API}/account/cart", headers=h, json={"product_id": p.id, "quantity": -3})
    assert bad.status_code == 422


# ---------------------------------------------------------------- upload
def test_upload_rejects_svg_and_fake_images(client, db):
    make_user(db, "ed@test.com", role="editor")
    h = login(client, "ed@test.com")
    svg = b'<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
    r = client.post(f"{API}/upload/image", headers=h, files={"file": ("x.svg", svg, "image/svg+xml")})
    assert r.status_code == 400
    fake = client.post(f"{API}/upload/image", headers=h, files={"file": ("x.png", b"<html>", "image/png")})
    assert fake.status_code == 400
    png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
    ok = client.post(f"{API}/upload/image", headers=h, files={"file": ("x.png", png, "image/png")})
    assert ok.status_code == 200 and ok.json()["url"].endswith(".png")
    import os
    from app.routers.upload import UPLOAD_DIR
    os.remove(os.path.join(UPLOAD_DIR, ok.json()["filename"]))


def test_customer_avatar_upload(client, db):
    make_user(db, "client@test.com")
    h = login(client, "client@test.com")
    png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
    files = {"file": ("a.png", png, "image/png")}
    # Sans connexion : refusé
    assert client.post(f"{API}/account/me/avatar", files=files).status_code == 401
    # Un faux fichier image est refusé
    bad = client.post(f"{API}/account/me/avatar", headers=h, files={"file": ("a.png", b"<html>", "image/png")})
    assert bad.status_code == 400
    # Un client ne peut toujours pas utiliser l'envoi d'images de l'administration
    assert client.post(f"{API}/upload/image", headers=h, files=files).status_code == 403
    ok = client.post(f"{API}/account/me/avatar", headers=h, files=files)
    assert ok.status_code == 200 and ok.json()["avatar_url"].endswith(".png")
    import os
    from app.routers.upload import UPLOAD_DIR
    os.remove(os.path.join(UPLOAD_DIR, ok.json()["avatar_url"].rsplit("/", 1)[1]))
    removed = client.delete(f"{API}/account/me/avatar", headers=h)
    assert removed.status_code == 200 and removed.json()["avatar_url"] is None


# ---------------------------------------------------------------- e-mails
def test_contact_email_is_html_escaped(client, emails):
    r = client.post(f"{API}/leads/contact", json={
        "full_name": "<a href='http://evil'>Cliquez</a>", "email": "x@test.com",
        "subject": "Test", "message": "<script>alert(1)</script>"})
    assert r.status_code == 201
    html = emails[0]["html"]
    assert "<script>" not in html and "&lt;script&gt;" in html
    assert "<a href='http://evil'>" not in html


# ---------------------------------------------------------------- limitation de débit
def test_login_rate_limited(client, db):
    make_user(db, "x@test.com")
    codes = [client.post(f"{API}/auth/login", data={"username": "x@test.com", "password": "faux"}).status_code
             for _ in range(11)]
    assert codes[:10] == [400] * 10 and codes[10] == 429


# ---------------------------------------------------------------- paramètres
def test_settings_bulk_update(client, db):
    make_user(db, "adm@test.com", role="admin")
    h = login(client, "adm@test.com")
    r = client.put(f"{API}/settings/", headers=h, json={"store_phone": "+224 600", "store_hours": "8h-19h"})
    assert r.status_code == 200
    assert client.get(f"{API}/settings/").json()["store_phone"] == "+224 600"
    make_user(db, "c@test.com")
    assert client.put(f"{API}/settings/", headers=login(client, "c@test.com"), json={"x": "y"}).status_code == 403


# ---------------------------------------------------------------- chatbot
def test_chatbot_word_matching(client, db):
    make_product(db, name="Samsung Galaxy S24 Ultra", slug="s24")
    r = client.post(f"{API}/assistant/query", json={"message": "Combien coûte le S24 Ultra ?"})
    assert "Paiement" not in r.json()["reply"]
    assert "Samsung" in r.json()["reply"]
