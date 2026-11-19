import os
import sys

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
os.environ.setdefault("ENVIRONMENT", "test")

from app.db.session import Base, get_db  # noqa: E402
import app.models  # noqa: E402,F401  (enregistre tous les modèles)
from app.main import app  # noqa: E402
from app.core.rate_limit import reset_rate_limits  # noqa: E402
from app.core.security import get_password_hash  # noqa: E402
from app.models.user import User  # noqa: E402
from app.models.category import Category  # noqa: E402
from app.models.product import Product  # noqa: E402

engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
TestingSession = sessionmaker(bind=engine, autocommit=False, autoflush=False)


@pytest.fixture()
def db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    session = TestingSession()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(db):
    def override_get_db():
        s = TestingSession()
        try:
            yield s
        finally:
            s.close()

    app.dependency_overrides[get_db] = override_get_db
    reset_rate_limits()
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture()
def emails(monkeypatch):
    """Capture les e-mails envoyés au lieu de les afficher."""
    sent = []

    def fake_send(to, subject, html):
        sent.append({"to": to, "subject": subject, "html": html})
        return True

    for mod in ("app.routers.auth", "app.routers.leads"):
        monkeypatch.setattr(f"{mod}.send_email", fake_send)
    return sent


def make_user(db, email, password="MotDePasse123", role="customer", verified=True):
    user = User(email=email, hashed_password=get_password_hash(password), full_name="Test " + role,
                role=role, is_active=True, email_verified=verified)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def login(client, email, password="MotDePasse123"):
    r = client.post("/api/v1/auth/login", data={"username": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def make_product(db, price=1_000_000, stock=5, name="iPhone Test", slug="iphone-test", cost=700_000):
    cat = db.query(Category).first()
    if not cat:
        cat = Category(name="Smartphones", slug="smartphones")
        db.add(cat)
        db.commit()
    p = Product(category_id=cat.id, name=name, slug=slug, price=price, stock_quantity=stock,
                cost_price=cost, is_active=True)
    db.add(p)
    db.commit()
    db.refresh(p)
    return p
