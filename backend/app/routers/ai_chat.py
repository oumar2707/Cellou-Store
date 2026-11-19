from datetime import datetime
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.product import Product
from app.models.coupon import Coupon
from app.core.rate_limit import chat_limit
from typing import List, Optional
import re

router = APIRouter(prefix="/ai-chat", tags=["AI Chatbot"])

class ChatQuery(BaseModel):
    message: str = Field(min_length=1, max_length=500)


def _has(msg: str, word: str) -> bool:
    """Mot ou expression entière (évite que « combien » déclenche « om »)."""
    return re.search(r"(?<!\w)" + re.escape(word) + r"(?!\w)", msg) is not None


def _has_any(msg: str, words) -> bool:
    return any(_has(msg, w) for w in words)

class ChatResponse(BaseModel):
    reply: str
    suggestions: List[str]
    products: Optional[List[dict]] = None

@router.post("/query", response_model=ChatResponse, dependencies=[Depends(chat_limit)])
def query_ai_assistant(data: ChatQuery, db: Session = Depends(get_db)):
    raw_msg = data.message.strip()
    user_msg = raw_msg.lower()
    
    # Fetch active products for DB context
    all_products = db.query(Product).filter(Product.is_active == True).all()

    # 1. Cities & Delivery in Guinea (Labé, Kankan, Kindia, Mamou, Nzérékoré, Boké, Siguiri, etc.)
    guinea_cities = ["labé", "labe", "kankan", "kindia", "mamou", "nzérékoré", "nzerekore", "boké", "boke", "siguiri", "kissidougou", "faranah", "macenta", "guéckédou", "gueckedou", "pita", "dalaba"]
    if _has_any(user_msg, guinea_cities) or _has_any(user_msg, ["interieur", "intérieur", "région", "region", "province", "expedition", "expédition", "livraison en province"]):
        found_city = next((city.capitalize() for city in guinea_cities if _has(user_msg, city)), "en province")
        return ChatResponse(
            reply=f"🚚 **Oui, nous livrons parfaitement à {found_city} et dans toute la Guinée !**\n\n"
                  f"Pour les clients situés hors de Conakry (à {found_city}, Kankan, Kindia, etc.) :\n"
                  f"• Nous expédions votre commande via nos agences de transport partenaires sécurisées (Express, Bus, Transports fiables) sous **24h à 48h**.\n"
                  f"• Colis soigneusement emballé et scellé avec suivi par téléphone.\n"
                  f"• Règlement sécurisé possible via **Orange Money** ou **MTN Mobile Money**.\n\n"
                  f"Souhaitez-vous passer commande ou choisir un matériel à expédier ?",
            suggestions=[
                "Comment payer par Orange Money ?",
                "Voir nos smartphones en stock",
                "Contacter un agent sur WhatsApp",
                "Quels sont les frais d'expédition ?"
            ]
        )

    # 2. General Delivery Queries (Conakry & Delivery Process)
    if _has_any(user_msg, ["livrer", "livraison", "expédier", "expedier", "frais de port", "domicile", "recevoir"]):
        return ChatResponse(
            reply="🚚 **Informations sur nos Livraisons chez AOD Mobile** :\n\n"
                  "• **Conakry** : Livraison express à domicile ou au bureau **100% GRATUITE** le jour même.\n"
                  "• **Intérieur de la Guinée (Labé, Kankan, Kindia, Nzérékoré, etc.)** : Expédition sécurisée sous 24h à 48h via nos transporteurs agréés.\n\n"
                  "Votre colis est vérifié et testé avant tout départ !",
            suggestions=[
                "Je suis à l'intérieur du pays",
                "Commander directement sur WhatsApp",
                "Payer par Orange Money"
            ]
        )

    # 3. Payment Methods (Orange Money, Mobile Money, Cash, Bank)
    if _has_any(user_msg, ["payer", "paiement", "orange money", "om", "mtn", "momo", "espece", "espèce", "virement", "carte", "chèque"]):
        return ChatResponse(
            reply="💳 **Moyens de Paiement Acceptés chez AOD Mobile** :\n\n"
                  "1. **Orange Money (OM)** : Simple et instantané au **+224 629 19 52 03**.\n"
                  "2. **MTN Mobile Money (MoMo)** : Règlement direct en boutique ou à distance.\n"
                  "3. **Paiement en Cash / Espèces** : À la livraison à Conakry ou en boutique.\n"
                  "4. **Virement Bancaire** : Idéal pour les commandes d'entreprises et devis d'équipement.",
            suggestions=[
                "Est-ce qu'il y a une garantie ?",
                "Passer commande sur WhatsApp",
                "Voir le catalogue de PC"
            ]
        )

    # 4. Warranty & Guarantee / Product Authenticity
    if _has_any(user_msg, ["garantie", "original", "authentique", "neuf", "occasion", "scellé", "fiable", "panne", "retour"]):
        return ChatResponse(
            reply="🛡️ **Garantie & Authenticité des Produits AOD** :\n\n"
                  "• **100% Produits Authentiques** : Tous nos smartphones, ordinateurs et accessoires sont d'origine constructeur avec boîtes scellées.\n"
                  "• **Garantie 6 à 12 Mois** : Remplacement ou réparation prise en charge en cas de défaut matériel.\n"
                  "• **Service Après-Vente (SAV)** : Notre atelier technique à Conakry assure le suivi et le support dédié.",
            suggestions=[
                "Où se trouve la boutique ?",
                "Voir nos smartphones iPhone & Samsung",
                "Demander un devis"
            ]
        )

    # 5. Product specific matching from DB
    matched_products = []
    for prod in all_products:
        prod_name_lower = prod.name.lower()
        prod_brand_lower = (prod.brand or "").lower()
        if any(_has(user_msg, word) for word in prod_name_lower.split() if len(word) > 2) or (prod_brand_lower and _has(user_msg, prod_brand_lower)):
            matched_products.append({
                "id": prod.id,
                "name": prod.name,
                "slug": prod.slug,
                "price": prod.price,
                "currency": prod.currency,
                "brand": prod.brand
            })

    # Deduplicate matching
    unique_matched = []
    seen_ids = set()
    for m in matched_products:
        if m["id"] not in seen_ids:
            seen_ids.add(m["id"])
            unique_matched.append(m)

    # 6. iPhone / Apple
    if _has_any(user_msg, ["iphone", "apple", "macbook", "ipad", "airpods"]):
        apple_items = [p for p in all_products if "apple" in (p.brand or "").lower() or any(k in p.name.lower() for k in ["iphone", "macbook", "ipad", "airpods", "apple watch"])]
        items_list = "\n".join([f"• **{p.name}** : {p.price:,.0f} GNF" for p in apple_items[:4]])
        return ChatResponse(
            reply=f"🍏 **Nos Équipements Apple en Stock chez AOD Mobile** :\n\n{items_list}\n\nTous nos appareils Apple sont vendus sous scellés officiels avec garantie.",
            suggestions=[
                "Prix de l'iPhone 15 Pro Max",
                "MacBook Pro 16 M3 Max",
                "Livraison hors de Conakry ?"
            ],
            products=[{"id": p.id, "name": p.name, "slug": p.slug, "price": p.price} for p in apple_items[:3]]
        )

    # 7. Samsung
    if _has_any(user_msg, ["samsung", "galaxy", "ultra"]):
        samsung_items = [p for p in all_products if "samsung" in (p.brand or "").lower() or "galaxy" in p.name.lower()]
        items_list = "\n".join([f"• **{p.name}** : {p.price:,.0f} GNF" for p in samsung_items[:4]])
        return ChatResponse(
            reply=f"📲 **Modèles Samsung Galaxy Disponibles** :\n\n{items_list}\n\nLequel vous intéresse le plus ?",
            suggestions=[
                "Détails sur le Galaxy S24 Ultra",
                "Prix du Galaxy A54 5G",
                "Payer par Orange Money"
            ],
            products=[{"id": p.id, "name": p.name, "slug": p.slug, "price": p.price} for p in samsung_items[:3]]
        )

    # 8. PC / Laptops
    if _has_any(user_msg, ["ordinateur", "pc", "laptop", "ordinateur portable", "bureautique", "hp", "dell", "lenovo", "asus", "gaming"]):
        pcs = [p for p in all_products if (p.category and "ordinateur" in p.category.slug.lower()) or (p.brand or "").lower() in ["hp", "dell", "lenovo", "asus"]]
        items_list = "\n".join([f"• **{p.name}** ({p.brand}) : {p.price:,.0f} GNF" for p in pcs[:5]])
        return ChatResponse(
            reply=f"💻 **Ordinateurs Portables & Stations de Travail** :\n\n{items_list}\n\nNous assurons également la configuration logicielle et la maintenance gratuite.",
            suggestions=[
                "HP ProBook 450 G10",
                "Lenovo ThinkPad X1 Carbon",
                "Demander un devis pro"
            ],
            products=[{"id": p.id, "name": p.name, "slug": p.slug, "price": p.price} for p in pcs[:3]]
        )

    # 9. Network / Routers
    if _has_any(user_msg, ["routeur", "wifi", "wi-fi", "réseau", "modem", "4g", "5g", "tp-link", "huawei", "connexion"]):
        routers = [p for p in all_products if "routeur" in p.name.lower() or "mesh" in p.name.lower() or "tp-link" in (p.brand or "").lower() or "huawei" in (p.brand or "").lower()]
        items_list = "\n".join([f"• **{p.name}** : {p.price:,.0f} GNF" for p in routers[:3]])
        return ChatResponse(
            reply=f"🌐 **Routeurs & Solutions Wi-Fi Haut Débit** :\n\n{items_list}\n\nBesoin d'un devis d'installation Wi-Fi dans vos locaux à Conakry ou en région ?",
            suggestions=[
                "Routeur 5G Huawei avec carte SIM",
                "Pack Mesh Wi-Fi 6 TP-Link",
                "Demander une étude réseau"
            ]
        )

    # 10. Promotions / Coupons
    if _has_any(user_msg, ["promo", "reduction", "réduction", "remise", "coupon", "code", "offre", "moins cher"]):
        now = datetime.now()
        coupons = [
            c for c in db.query(Coupon).filter(Coupon.is_active == True).all()
            if (not c.start_date or c.start_date <= now)
            and (not c.end_date or c.end_date >= now)
            and (c.max_uses is None or (c.current_uses or 0) < c.max_uses)
        ][:3]
        lines = []
        for c in coupons:
            if c.discount_type == "percent":
                txt = f"-{c.discount_value:g}% de réduction"
            else:
                txt = f"-{c.discount_value:,.0f} GNF de réduction".replace(",", " ")
            if c.min_order_amount:
                txt += f" dès {c.min_order_amount:,.0f} GNF d'achat".replace(",", " ")
            lines.append(f"• Code **{c.code}** : {txt}.")
        promo_text = "\n".join(lines) if lines else "• Aucun code promo n'est actif pour le moment, mais consultez notre page Promotions !"
        return ChatResponse(
            reply="🎉 **Promotions & Réductions du Moment** :\n\n"
                  f"{promo_text}\n"
                  "• **Livraison Gratuite à Conakry** !",
            suggestions=[
                "Voir la page des promotions",
                "Comment appliquer un coupon ?",
                "Commander sur WhatsApp"
            ]
        )

    # 11. Location & Contact
    if _has_any(user_msg, ["adresse", "boutique", "trouver", "situé", "situé", "situe", "emplacement", "lieu", "conakry", "kaloum", "dixinn", "contact", "numéro", "telephone"]):
        return ChatResponse(
            reply="📍 **AOD Mobile Connect & Tech** est basé à **Conakry (Dixinn / Kaloum), Guinée**.\n\n"
                  "🕒 **Horaires d'ouverture** : Lundi - Samedi de 08h30 à 19h00.\n"
                  "📞 **Téléphone / WhatsApp** : +224 629 19 52 03\n"
                  "🚚 **Expédition** : Envoi rapide dans toutes les villes de Guinée (Labé, Kankan, Kindia...).",
            suggestions=[
                "Puis-je me faire livrer à Labé ou Kankan ?",
                "Discuter sur WhatsApp",
                "Voir nos offres smartphones"
            ]
        )

    # 12. Devis / Repairs / Maintenance
    if _has_any(user_msg, ["devis", "maintenance", "reparation", "réparation", "panne", "service", "installation", "nettoyage"]):
        return ChatResponse(
            reply="🛠️ **Service Technique & Devis Personnalisé** :\n\n"
                  "AOD Mobile Connect & Tech propose des services d'entretien informatique, de réinstallation système, de réparation d'écran et d'installation de réseau Wi-Fi d'entreprise.\n\n"
                  "Les devis sont **100% gratuits** !",
            suggestions=[
                "Remplir le formulaire de devis",
                "Contacter l'atelier sur WhatsApp",
                "Voir la boutique"
            ]
        )

    # 13. Greetings
    if _has_any(user_msg, ["bonjour", "salut", "hello", "hi", "coucou", "bonsoir", "salam"]):
        return ChatResponse(
            reply="Bonjour et bienvenue chez **AOD Mobile Connect & Tech** ! 📱💻\n\nJe suis l'assistant virtuel IA. Que souhaitez-vous savoir sur nos smartphones, nos PC portables, nos tarifs ou la livraison en Guinée ?",
            suggestions=[
                "Combien coûte le S24 Ultra ?",
                "Livrez-vous à Labé ou Kankan ?",
                "Quels PC portables sont disponibles ?",
                "Quels sont vos codes promo ?"
            ]
        )

    # If products were matched naturally from keywords
    if unique_matched:
        matched_subset = unique_matched[:3]
        items_str = "\n".join([f"• **{m['name']}** ({m['brand']}) : {m['price']:,.0f} GNF" for m in matched_subset])
        return ChatResponse(
            reply=f"Voici les équipements correspondants à votre recherche chez **AOD Mobile** :\n\n{items_str}\n\nSouhaitez-vous voir la fiche produit ou commander directement via WhatsApp ?",
            suggestions=[f"Voir {matched_subset[0]['name']}", "Payer par Orange Money", "Livraison à l'intérieur du pays"],
            products=[{"id": p["id"], "name": p["name"], "slug": p["slug"], "price": p["price"]} for p in matched_subset]
        )

    # Smart Comprehensive Conversational Fallback
    return ChatResponse(
        reply=f"Je prends bien en note votre demande : « *{raw_msg}* ».\n\n"
              f"En tant qu'assistant virtuel **AOD Mobile Connect & Tech**, je peux vous renseigner sur :\n"
              f"• **Nos téléphones et PC portables en stock** à Conakry.\n"
              f"• **Les livraisons dans toute la Guinée** (Labé, Kankan, Kindia, Nzérékoré...).\n"
              f"• **Les paiements par Orange Money et Mobile Money**.\n"
              f"• **La garantie de 6 à 12 mois** sur tout notre matériel.\n\n"
              f"Souhaitez-vous parler directement avec un conseiller commercial ?",
        suggestions=[
            "Est-ce qu'on peut livrer à Labé / Kankan ?",
            "Quels sont vos smartphones en stock ?",
            "Quels sont vos PC portables disponibles ?",
            "Contacter un conseiller sur WhatsApp"
        ]
    )
