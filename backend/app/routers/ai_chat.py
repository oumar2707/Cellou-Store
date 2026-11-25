"""
Assistant de la boutique (réponses par mots-clés, sans service d'IA externe).

Les coordonnées affichées viennent des paramètres du site (Admin > Paramètres),
avec les valeurs de la configuration en secours.
"""
import re
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.rate_limit import chat_limit
from app.db.session import get_db
from app.models.coupon import Coupon
from app.models.product import Product
from app.services.store import store_info

router = APIRouter(prefix="/ai-chat", tags=["Assistant"])


class ChatQuery(BaseModel):
    message: str = Field(min_length=1, max_length=500)


class ChatResponse(BaseModel):
    reply: str
    suggestions: List[str]
    products: Optional[List[dict]] = None


def _has(msg: str, word: str) -> bool:
    """Mot ou expression entière (évite que « combien » déclenche « om »)."""
    return re.search(r"(?<!\w)" + re.escape(word) + r"(?!\w)", msg) is not None


def _has_any(msg: str, words) -> bool:
    return any(_has(msg, w) for w in words)


def _price(value: float) -> str:
    return f"{value:,.0f}".replace(",", " ") + " GNF"


def _product_lines(products, limit: int = 4) -> str:
    return "\n".join(f"• **{p.name}** : {_price(p.price)}" for p in products[:limit])


def _product_cards(products, limit: int = 3) -> list:
    return [{"id": p.id, "name": p.name, "slug": p.slug, "price": p.price} for p in products[:limit]]


@router.post("/query", response_model=ChatResponse, dependencies=[Depends(chat_limit)])
def query_assistant(data: ChatQuery, db: Session = Depends(get_db)):
    store = store_info(db)
    raw_msg = data.message.strip()
    user_msg = raw_msg.lower()
    phones = " / ".join(p for p in (store["phone"], store["phone_secondary"]) if p)

    all_products = db.query(Product).filter(Product.is_active == True).all()  # noqa: E712
    in_stock = [p for p in all_products if (p.stock_quantity or 0) > 0]

    # 1. Livraison / retrait
    if _has_any(user_msg, ["livrer", "livraison", "livrez", "expédier", "expedier", "expédition", "expedition",
                           "domicile", "recevoir", "envoyer", "retrait", "récupérer", "recuperer"]):
        return ChatResponse(
            reply=f"🛍️ **Retrait en boutique** : gratuit, au {store['address']}.\n\n"
                  f"🚚 **Livraison** : possible sur demande. Écrivez-nous sur WhatsApp ({store['phone']}) "
                  "en indiquant votre ville et votre quartier : nous vous confirmons les modalités et le délai.",
            suggestions=["Où se trouve la boutique ?", "Comment payer ?", "Quels smartphones avez-vous ?"],
        )

    # 2. Adresse, horaires, contact
    if _has_any(user_msg, ["adresse", "boutique", "où", "ou se trouve", "situé", "situe", "trouver", "emplacement",
                           "horaire", "horaires", "ouvert", "ouverture", "heure", "contact", "numéro", "numero",
                           "appeler", "joindre", "labé", "labe", "marché", "marche"]):
        return ChatResponse(
            reply=f"📍 **{store['name']}** se trouve au **{store['address']}**.\n\n"
                  f"🕒 **Horaires** : {store['hours']}.\n"
                  f"📞 **Téléphone / WhatsApp** : {phones}\n"
                  f"✉️ **E-mail** : {store['email']}",
            suggestions=["Quels smartphones avez-vous ?", "Comment payer ?", "Avez-vous des codes promo ?"],
        )

    # 3. Paiement
    if _has_any(user_msg, ["payer", "paiement", "orange money", "om", "mtn", "momo", "mobile money",
                           "espèce", "espece", "espèces", "especes", "virement", "cash"]):
        return ChatResponse(
            reply="💳 **Moyens de paiement** :\n\n"
                  "• **Espèces** en boutique ou à la réception.\n"
                  f"• **Orange Money / Mobile Money** : nous vous envoyons les instructions sur WhatsApp ({store['phone']}) après votre commande.\n"
                  "• **Virement bancaire** : coordonnées communiquées sur demande.",
            suggestions=["Où se trouve la boutique ?", "Avez-vous des codes promo ?", "Quels ordinateurs avez-vous ?"],
        )

    # 4. Garantie / authenticité
    if _has_any(user_msg, ["garantie", "garanti", "original", "originaux", "authentique", "neuf", "neufs",
                           "occasion", "scellé", "scelle", "retour", "échange", "echange"]):
        return ChatResponse(
            reply=f"🛡️ Chez **{store['name']}**, nos produits sont vérifiés avant la vente.\n\n"
                  "Les conditions de garantie dépendent de chaque produit et de chaque marque : "
                  f"demandez-les en boutique ou sur WhatsApp ({store['phone']}) avant votre achat.",
            suggestions=["Quels smartphones avez-vous ?", "Où se trouve la boutique ?"],
        )

    # 5. Codes promo
    if _has_any(user_msg, ["promo", "promos", "promotion", "reduction", "réduction", "remise", "coupon", "code",
                           "offre", "offres", "moins cher", "solde", "soldes"]):
        now = datetime.now()
        coupons = [
            c for c in db.query(Coupon).filter(Coupon.is_active == True).all()  # noqa: E712
            if (not c.start_date or c.start_date <= now)
            and (not c.end_date or c.end_date >= now)
            and (c.max_uses is None or (c.current_uses or 0) < c.max_uses)
        ][:3]
        lines = []
        for c in coupons:
            txt = f"-{c.discount_value:g} %" if c.discount_type == "percent" else f"-{_price(c.discount_value)}"
            if c.min_order_amount:
                txt += f" dès {_price(c.min_order_amount)} d'achat"
            lines.append(f"• Code **{c.code}** : {txt}")
        promo_text = "\n".join(lines) if lines else "• Aucun code promo n'est actif pour le moment."
        return ChatResponse(
            reply=f"🎉 **Promotions du moment** :\n\n{promo_text}\n\n"
                  "Saisissez votre code dans le panier : la réduction est appliquée automatiquement.",
            suggestions=["Voir la page des promotions", "Quels smartphones avez-vous ?"],
        )

    # 6. Familles de produits
    families = [
        (["iphone", "apple", "macbook", "ipad", "airpods"],
         lambda p: "apple" in (p.brand or "").lower() or any(k in p.name.lower() for k in ["iphone", "macbook", "ipad", "airpods"]),
         "🍏 **Nos produits Apple**"),
        (["samsung", "galaxy"],
         lambda p: "samsung" in (p.brand or "").lower() or "galaxy" in p.name.lower(),
         "📱 **Nos Samsung Galaxy**"),
        (["ordinateur", "ordinateurs", "pc", "laptop", "portable", "hp", "dell", "lenovo", "asus"],
         lambda p: (p.category and "ordinateur" in (p.category.slug or "").lower())
                   or (p.brand or "").lower() in ["hp", "dell", "lenovo", "asus", "acer"],
         "💻 **Nos ordinateurs**"),
        (["routeur", "routeurs", "wifi", "wi-fi", "modem", "4g", "5g", "box"],
         lambda p: any(k in p.name.lower() for k in ["routeur", "modem", "mesh", "wi-fi", "wifi"]),
         "🌐 **Routeurs et modems**"),
        (["accessoire", "accessoires", "chargeur", "câble", "cable", "coque", "écouteur", "ecouteur", "écouteurs",
          "ecouteurs", "casque", "powerbank", "batterie"],
         lambda p: p.category is not None and "accessoire" in (p.category.slug or "").lower(),
         "🎧 **Nos accessoires**"),
        (["montre", "montres", "smartwatch", "bracelet connecté"],
         lambda p: p.category is not None and "montre" in (p.category.slug or "").lower(),
         "⌚ **Nos montres**"),
        (["lunette", "lunettes", "solaire", "soleil"],
         lambda p: p.category is not None and "lunette" in (p.category.slug or "").lower(),
         "🕶️ **Nos lunettes**"),
        (["casquette", "casquettes", "chapeau", "bonnet"],
         lambda p: p.category is not None and "casquette" in (p.category.slug or "").lower(),
         "🧢 **Nos casquettes**"),
        (["sac", "sacs", "sacoche", "sac à dos", "sac a dos", "enceinte", "enceintes"],
         lambda p: p.category is not None and "sac" in (p.category.slug or "").lower(),
         "🎒 **Sacs & divers**"),
        (["smartphone", "smartphones", "téléphone", "telephone", "téléphones", "telephones", "mobile", "portable"],
         lambda p: p.category is not None and any(k in (p.category.slug or "").lower() for k in ["smartphone", "telephone"]),
         "📱 **Nos smartphones**"),
    ]
    for keywords, match, title in families:
        if _has_any(user_msg, keywords):
            items = [p for p in in_stock if match(p)]
            if not items:
                return ChatResponse(
                    reply=f"{title} : aucun modèle n'est en stock en ce moment.\n\n"
                          f"Écrivez-nous sur WhatsApp ({store['phone']}) : nous vous prévenons dès le prochain arrivage.",
                    suggestions=["Voir toute la boutique", "Où se trouve la boutique ?"],
                )
            return ChatResponse(
                reply=f"{title} en stock :\n\n{_product_lines(items)}\n\nCliquez sur un produit pour voir sa fiche.",
                suggestions=["Comment payer ?", "Où se trouve la boutique ?", "Avez-vous des codes promo ?"],
                products=_product_cards(items),
            )

    # 7. Salutations
    if _has_any(user_msg, ["bonjour", "salut", "hello", "coucou", "bonsoir", "salam", "bjr"]):
        return ChatResponse(
            reply=f"Bonjour et bienvenue chez **{store['name']}** ! 👋\n\n"
                  f"{store['slogan']} Que recherchez-vous aujourd'hui ?",
            suggestions=["Quels smartphones avez-vous ?", "Où se trouve la boutique ?", "Comment payer ?",
                         "Avez-vous des codes promo ?"],
        )

    # 8. Recherche libre dans le catalogue (nom ou marque)
    matched = []
    for p in all_products:
        words = [w for w in p.name.lower().split() if len(w) > 2]
        if any(_has(user_msg, w) for w in words) or (p.brand and _has(user_msg, p.brand.lower())):
            matched.append(p)
    if matched:
        return ChatResponse(
            reply=f"Voici ce que j'ai trouvé chez **{store['name']}** :\n\n{_product_lines(matched, 3)}\n\n"
                  "Vous pouvez voir la fiche produit ou commander directement sur WhatsApp.",
            suggestions=["Comment payer ?", "Où se trouve la boutique ?"],
            products=_product_cards(matched),
        )

    # 9. Réponse par défaut
    return ChatResponse(
        reply=f"Je peux vous renseigner sur nos **produits en stock**, nos **prix**, le **paiement**, "
              f"les **promotions** et l'**adresse** de la boutique à {store['city']}.\n\n"
              f"Pour une question précise, notre équipe vous répond sur WhatsApp au **{store['phone']}**.",
        suggestions=["Quels smartphones avez-vous ?", "Où se trouve la boutique ?", "Comment payer ?"],
    )
