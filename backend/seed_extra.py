"""
Rayons et produits supplémentaires de Cellou Store (affiches de la boutique) :
accessoires téléphone, montres, lunettes, casquettes, sacs & divers.

Ajout « idempotent » : seuls les produits dont le slug n'existe pas encore sont
créés, le catalogue existant n'est jamais modifié. Prix en GNF indicatifs
(estimations marché de Labé), à ajuster dans Admin > Produits.
Photos : Unsplash (licence libre, https://unsplash.com/license).
"""
from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.product import Product, ProductImage


def _img(photo: str) -> str:
    """Identifiant Unsplash, ou chemin d'une image du site (dossier frontend/public)."""
    if photo.startswith("/") or photo.startswith("http"):
        return photo
    return f"https://images.unsplash.com/photo-{photo}?w=800&auto=format&fit=crop&q=80"


EXTRA_CATEGORIES = [
    # Rayon déjà présent dans le seed principal : recréé seulement s'il a été supprimé
    {"name": "Accessoires Téléphone", "slug": "accessoires-telephone", "description": "Coques, verres trempés, chargeurs et écouteurs sans fil"},
    {"name": "Montres", "slug": "montres", "description": "Montres connectées et montres classiques pour homme et femme"},
    {"name": "Lunettes", "slug": "lunettes", "description": "Lunettes de soleil et lunettes de protection pour écrans"},
    {"name": "Casquettes", "slug": "casquettes", "description": "Casquettes tendance pour tous les styles"},
    {"name": "Sacs & Divers", "slug": "sacs-et-divers", "description": "Sacs à dos, petits sacs et petit matériel électronique"},
]

# (catégorie, nom, slug, description courte, prix, prix barré, stock, marque, photo Unsplash)
EXTRA_PRODUCTS = [
    # --- Accessoires téléphone ---
    ("accessoires-telephone", "Coque antichoc noire", "coque-antichoc-noire",
     "Coque fine et résistante qui protège votre téléphone des chocs et des rayures.", 45_000, None, 40, None, "1601593346740-925612772716"),
    ("accessoires-telephone", "Coque transparente renforcée", "coque-transparente-renforcee",
     "Coque transparente aux coins renforcés : votre téléphone reste visible et protégé.", 35_000, None, 40, None, "1605236453806-6ff36851218e"),
    ("accessoires-telephone", "Chargeur rapide USB-C 20 W avec câble", "chargeur-rapide-usb-c-20w",
     "Chargeur secteur rapide 20 W avec son câble, compatible iPhone et Android.", 120_000, 140_000, 30, None, "1583863788434-e58a36330cf0"),
    ("accessoires-telephone", "Écouteurs sans fil Bluetooth noirs", "ecouteurs-sans-fil-bluetooth-noirs",
     "Écouteurs sans fil avec boîtier de charge, son clair et bonne autonomie.", 250_000, None, 20, None, "1606220588913-b3aacb4d2f46"),
    ("accessoires-telephone", "Écouteurs sans fil compacts", "ecouteurs-sans-fil-compacts",
     "Écouteurs intra-auriculaires légers avec boîtier de recharge de poche.", 350_000, None, 15, None, "1590658268037-6bf12165a8df"),
    ("accessoires-telephone", "Batterie externe Xiaomi 20 000 mAh", "batterie-externe-xiaomi-20000mah",
     "Power bank 20 000 mAh pour recharger votre téléphone plusieurs fois.", 280_000, 300_000, 15, "Xiaomi", "1609091839311-d5365f9ff1c5"),
    # --- Montres ---
    ("montres", "Montre connectée sport noire", "montre-connectee-sport-noire",
     "Montre connectée : notifications, suivi des pas, du sommeil et du rythme cardiaque.", 350_000, 400_000, 15, None, "1546868871-7041f2a55e12"),
    ("montres", "Montre connectée écran AMOLED", "montre-connectee-ecran-amoled",
     "Grand écran couleur, appels Bluetooth et nombreux modes sport.", 450_000, None, 10, None, "1579586337278-3befd40fd17a"),
    ("montres", "Montre classique bracelet cuir", "montre-classique-bracelet-cuir",
     "Montre élégante à cadran blanc et bracelet en cuir.", 250_000, None, 12, None, "1524592094714-0f0654e20314"),
    ("montres", "Montre chronographe or rose", "montre-chronographe-or-rose",
     "Montre chronographe au boîtier doré rose, pour un style raffiné.", 400_000, None, 8, None, "1522312346375-d1a52e2b99b3"),
    ("montres", "Montre homme cadran bleu", "montre-homme-cadran-bleu",
     "Montre homme au cadran bleu profond et bracelet en cuir.", 450_000, 500_000, 8, None, "1619134778706-7015533a6150"),
    ("montres", "Montre minimaliste blanche", "montre-minimaliste-blanche",
     "Montre au design épuré, légère et confortable au quotidien.", 200_000, None, 12, None, "1523275335684-37898b6baf30"),
    # --- Lunettes ---
    ("lunettes", "Lunettes de soleil classiques noires", "lunettes-soleil-classiques-noires",
     "Monture noire intemporelle et verres teintés anti-UV.", 120_000, None, 20, None, "1572635196237-14b3f281503f"),
    ("lunettes", "Lunettes de soleil rondes dorées", "lunettes-soleil-rondes-dorees",
     "Monture ronde fine dorée, verres foncés anti-UV.", 130_000, None, 15, None, "1511499767150-a48a237f0083"),
    ("lunettes", "Lunettes de soleil monture transparente", "lunettes-soleil-monture-transparente",
     "Monture transparente tendance et verres ambrés anti-UV.", 110_000, None, 15, None, "1577803645773-f96470509666"),
    ("lunettes", "Lunettes anti-lumière bleue", "lunettes-anti-lumiere-bleue",
     "Réduisent la fatigue des yeux devant le téléphone et l'ordinateur.", 100_000, 120_000, 20, None, "1574258495973-f010dfbb5371"),
    # --- Casquettes ---
    ("casquettes", "Casquette trucker blanche", "casquette-trucker-blanche",
     "Casquette à filet respirante, réglable à l'arrière.", 70_000, None, 25, None, "1588850561407-ed78c282e89b"),
    ("casquettes", "Casquette délavée grise", "casquette-delavee-grise",
     "Casquette en coton délavé, look décontracté, taille réglable.", 80_000, None, 25, None, "1521369909029-2afed882baee"),
    ("casquettes", "Casquette beige brodée", "casquette-beige-brodee",
     "Casquette beige en coton avec petite broderie, taille réglable.", 75_000, None, 20, None, "1575428652377-a2d80e2277fc"),
    # --- Sacs & divers ---
    ("sacs-et-divers", "Sac à dos urbain bleu marine", "sac-a-dos-urbain-bleu-marine",
     "Sac à dos sobre et pratique pour les cours, le travail ou la ville.", 250_000, None, 10, None, "1553062407-98eeb64c6a62"),
    ("sacs-et-divers", "Sac à dos en toile kaki", "sac-a-dos-toile-kaki",
     "Sac à dos en toile résistante avec sangles en cuir.", 280_000, None, 8, None, "1491637639811-60e2756cc1c7"),
    ("sacs-et-divers", "Sac à dos en cuir marron", "sac-a-dos-cuir-marron",
     "Sac à dos en cuir au style vintage, spacieux et robuste.", 450_000, 500_000, 5, None, "1622560480605-d83c853bc5c3"),
    ("sacs-et-divers", "Petit sac à main rouge", "petit-sac-a-main-rouge",
     "Petit sac à main élégant avec poignée et bandoulière.", 300_000, None, 6, None, "1584917865442-de89df76afd3"),
    ("sacs-et-divers", "Sac à main bleu canard", "sac-a-main-bleu-canard",
     "Sac à main bleu canard au fermoir doré, avec bandoulière.", 320_000, None, 6, None, "1594223274512-ad4803739b7c"),
    ("sacs-et-divers", "Enceinte Bluetooth JBL Flip", "enceinte-bluetooth-jbl-flip",
     "Enceinte portable étanche au son puissant, idéale partout.", 900_000, None, 8, "JBL", "1608043152269-423dbba4e7e1"),
]


# Produits photographiés par la boutique (images dans frontend/public/products/).
# Plusieurs photos possibles : la première est l'image principale.
def _p(name: str) -> str:
    return f"/products/{name}.webp"


SHOP_PRODUCTS = [
    # --- Casquettes ---
    ("casquettes", "Casquette NY noire", "casquette-ny-noire",
     "Casquette noire brodée du logo NY, visière incurvée, taille réglable.", 120_000, None, 20, None,
     [_p("casquette-ny-noire-1"), _p("casquette-ny-noire-2"), _p("casquette-ny-noire-3")]),
    ("casquettes", "Casquette NY rouge", "casquette-ny-rouge",
     "Casquette rouge brodée du logo NY blanc, taille réglable.", 120_000, None, 15, None, [_p("casquette-ny-rouge")]),
    ("casquettes", "Casquettes équipes NBA", "casquettes-equipes-nba",
     "Casquettes aux couleurs des équipes NBA (Lakers, Bulls, Celtics, Raptors…). Plusieurs modèles disponibles.",
     150_000, None, 20, None, [_p("casquettes-nba")]),
    ("casquettes", "Casquette noire unie", "casquette-noire-unie",
     "Casquette noire sobre en coton, s'accorde avec toutes les tenues.", 60_000, None, 30, None, [_p("casquette-noire-unie")]),
    ("casquettes", "Casquette en laine grise", "casquette-laine-grise",
     "Casquette chaude en laine chinée grise avec écusson en cuir.", 90_000, None, 12, None, [_p("casquette-laine-grise")]),
    # --- Montres ---
    ("montres", "Montre homme bracelet milanais bleu", "montre-bracelet-milanais-bleu",
     "Montre élégante au cadran bleu et chiffres romains, bracelet en maille milanaise.", 450_000, None, 6, None,
     [_p("montre-bracelet-milanais-bleu")]),
    ("montres", "Montre automatique rectangulaire cuir", "montre-rectangulaire-automatique-cuir",
     "Montre automatique au boîtier rectangulaire doré et bracelet en cuir marron.", 600_000, 650_000, 5, None,
     [_p("montre-rectangulaire-automatique-cuir")]),
    ("montres", "Montre squelette automatique acier", "montre-squelette-automatique-acier",
     "Mécanisme apparent, aiguilles luminescentes et bracelet en acier. Livrée en coffret.", 550_000, None, 5, None,
     [_p("montre-squelette-automatique-acier")]),
    ("montres", "Montre Festina chronographe bleue", "montre-festina-chronographe-bleue",
     "Chronographe Festina au cadran bleu, bracelet en cuir bleu.", 1_500_000, None, 3, "Festina",
     [_p("montre-festina-chronographe-bleue")]),
    ("montres", "Montres homme haut de gamme", "montres-homme-haut-de-gamme",
     "Sélection de montres homme haut de gamme, plusieurs modèles en boutique. Demandez les disponibilités.",
     500_000, None, 10, None, [_p("montres-homme-haut-de-gamme")]),
    # --- Lunettes ---
    ("lunettes", "Lunettes anti-lumière bleue monture bleue", "lunettes-anti-lumiere-bleue-monture-bleue",
     "Monture bleue et écaille, verres filtrant la lumière bleue des écrans.", 120_000, None, 15, None,
     [_p("lunettes-anti-lumiere-bleue-monture-bleue")]),
    ("lunettes", "Lunettes de soleil sport effet miroir", "lunettes-soleil-sport-miroir",
     "Lunettes de sport enveloppantes, verres miroir anti-UV.", 150_000, None, 12, None, [_p("lunettes-soleil-sport-miroir")]),
    ("lunettes", "Lunettes de soleil noires épaisses", "lunettes-soleil-noires-epaisses",
     "Monture noire épaisse au style moderne, verres foncés anti-UV.", 130_000, None, 15, None,
     [_p("lunettes-soleil-noires-epaisses")]),
    ("lunettes", "Lunettes de vue (montures variées)", "lunettes-de-vue-montures-variees",
     "Large choix de montures de lunettes de vue. Passez en boutique pour essayer.", 150_000, None, 20, None,
     [_p("lunettes-de-vue-montures-variees")]),
    # --- Sacs & divers ---
    ("sacs-et-divers", "Sacoche bandoulière cuir noire", "sacoche-bandouliere-cuir-noire",
     "Sacoche homme en cuir noir, plusieurs compartiments, bandoulière réglable.", 180_000, None, 10, None,
     [_p("sacoche-bandouliere-cuir-noire")]),
    ("sacs-et-divers", "Sacoche bandoulière cuir marron", "sacoche-bandouliere-cuir-marron",
     "Petite sacoche en cuir marron, idéale pour téléphone, papiers et portefeuille.", 200_000, None, 8, None,
     [_p("sacoche-bandouliere-cuir-marron")]),
    ("sacs-et-divers", "Sacoche bandoulière nylon noire", "sacoche-bandouliere-nylon-noire",
     "Sacoche légère en nylon noir, résistante et pratique au quotidien.", 150_000, None, 10, None,
     [_p("sacoche-bandouliere-nylon-noire")]),
    ("sacs-et-divers", "Pochette homme noire", "pochette-homme-noire",
     "Pochette à main zippée noire pour ranger téléphone, argent et documents.", 120_000, None, 10, None,
     [_p("pochette-homme-noire")]),
    ("sacs-et-divers", "Boxers Calvin Klein (lot de 3)", "boxers-calvin-klein-lot-de-3",
     "Lot de 3 boxers en coton stretch, ceinture élastique logotée.", 250_000, None, 15, "Calvin Klein",
     [_p("boxers-calvin-klein-lot-de-3-1"), _p("boxers-calvin-klein-lot-de-3-2")]),
]


def seed_extra_products(db: Session, categories_map: dict) -> int:
    """Crée les rayons et produits manquants. Renvoie le nombre de produits ajoutés."""
    for cat_data in EXTRA_CATEGORIES:
        cat = db.query(Category).filter(Category.slug == cat_data["slug"]).first()
        if not cat:
            cat = Category(**cat_data)
            db.add(cat)
            db.commit()
            db.refresh(cat)
        categories_map[cat_data["slug"]] = cat

    added = 0
    for cat_slug, name, slug, short_desc, price, compare, stock, brand, photo in EXTRA_PRODUCTS + SHOP_PRODUCTS:
        if db.query(Product.id).filter(Product.slug == slug).first():
            continue
        cat = categories_map.get(cat_slug) or db.query(Category).filter(Category.slug == cat_slug).first()
        product = Product(
            category_id=cat.id,
            name=name,
            slug=slug,
            short_description=short_desc,
            description=short_desc,
            price=float(price),
            compare_at_price=float(compare) if compare else None,
            stock_quantity=stock,
            brand=brand,
            is_featured=False,
            is_new=True,
            is_active=True,
        )
        db.add(product)
        db.flush()
        photos = photo if isinstance(photo, list) else [photo]
        for position, ph in enumerate(photos):
            db.add(ProductImage(product_id=product.id, url=_img(ph), alt_text=name, position=position))
        added += 1
    db.commit()
    return added
