import os
import sys
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.user import User
from app.models.setting import SiteSetting
from app.models.category import Category
from app.models.product import Product, ProductImage, ProductVariant
from app.models.service import Service
from app.models.faq import FAQItem
from seed_extra import seed_extra_products
from app.models.testimonial import Testimonial
from app.models.blog import BlogPost, BlogCategory
from app.models.faq import FAQItem

from app.core.security import get_password_hash

def seed_db():
    db: Session = SessionLocal()
    try:
        print("Seeding database with full 22-product catalog & blog articles...")

        # 1. Super Admin : identifiants lus dans l'environnement (jamais dans le code)
        admin = None
        admin_email = os.getenv("SEED_ADMIN_EMAIL", "").strip().lower()
        admin_password = os.getenv("SEED_ADMIN_PASSWORD", "")
        admin_name = os.getenv("SEED_ADMIN_NAME", "Super Admin")
        if admin_email:
            admin = db.query(User).filter(User.email == admin_email).first()
            if not admin:
                if len(admin_password) < 12:
                    print("ERREUR : SEED_ADMIN_PASSWORD doit contenir au moins 12 caractères.")
                    sys.exit(1)
                admin = User(
                    email=admin_email,
                    hashed_password=get_password_hash(admin_password),
                    full_name=admin_name,
                    role="super_admin",
                    is_active=True,
                    email_verified=True
                )
                db.add(admin)
                db.commit()
                print(f"Super admin créé : {admin_email}")
        else:
            print("SEED_ADMIN_EMAIL non défini : aucun super admin créé.")

        # 2. Site Settings
        # Clés lues par le site public et modifiables dans Admin > Paramètres
        settings_to_seed = {
            "store_address": "Marché Central, en face d'OraBank, Labé, Guinée",
            "store_phone": "+224 629 19 52 03",
            "store_phone_secondary": "+224 622 37 33 31",
            "store_whatsapp": "+224629195203",
            "store_telegram": "+224629195203",
            "store_email": "dialoalphoumar021@gmail.com",
            "store_hours": "Ouvert 7j/7",
        }

        for key, val in settings_to_seed.items():
            setting = db.query(SiteSetting).filter(SiteSetting.key == key).first()
            if not setting:
                setting = SiteSetting(key=key, value=val)
                db.add(setting)
        db.commit()

        # 3. Categories
        categories_data = [
            {"name": "Smartphones", "slug": "smartphones", "description": "Téléphones haut de gamme et milieu de gamme authentiques"},
            {"name": "Accessoires Téléphone", "slug": "accessoires-telephone", "description": "Coques, verres trempés, chargeurs et écouteurs sans fil"},
            {"name": "Ordinateurs & Accessoires", "slug": "ordinateurs-et-accessoires", "description": "PC portables professionnels, écrans et périphériques PC"},
            {"name": "Routeurs & Solutions Wi-Fi", "slug": "routeurs-et-solutions-wi-fi", "description": "Matériel réseau, modems 4G/5G et Wi-Fi 6 haute vitesse"},
        ]

        categories_map = {}
        for cat_data in categories_data:
            cat = db.query(Category).filter(Category.slug == cat_data["slug"]).first()
            if not cat:
                cat = Category(
                    name=cat_data["name"],
                    slug=cat_data["slug"],
                    description=cat_data["description"]
                )
                db.add(cat)
                db.commit()
                db.refresh(cat)
            categories_map[cat_data["slug"]] = cat

        # Le catalogue de démonstration n'est (ré)injecté que si la table est vide,
        # ou si SEED_RESET_PRODUCTS=1 est explicitement demandé (hors production).
        reset = os.getenv("SEED_RESET_PRODUCTS") == "1"
        if reset and os.getenv("ENVIRONMENT", "development").lower() == "production":
            print("ERREUR : SEED_RESET_PRODUCTS est interdit en production.")
            sys.exit(1)
        if db.query(Product).count() > 0 and not reset:
            added = seed_extra_products(db, categories_map)
            print(f"Des produits existent déjà : catalogue conservé, {added} nouveau(x) produit(s) ajouté(s).")
            print("Seeding terminé (paramètres et compte admin uniquement).")
            return
        db.query(ProductImage).delete()
        db.query(ProductVariant).delete()
        db.query(Product).delete()
        db.commit()

        # 4. Products Data (22 Items)
        products_data = [
            # --- SMARTPHONES (6 products) ---
            {
                "category_slug": "smartphones",
                "name": "Samsung Galaxy S24 Ultra",
                "slug": "samsung-galaxy-s24-ultra",
                "short_description": "Smartphone haut de gamme Samsung avec IA intégrée (Galaxy AI) et stylet S Pen.",
                "description": "Le Galaxy S24 Ultra est le fleuron de Samsung, doté d'un capteur photo exceptionnel de 200 Mpx, d'un écran AMOLED 120Hz et du puissant processeur Snapdragon 8 Gen 3.",
                "price": 6700000.0,
                "compare_at_price": 7000000.0,
                "stock_quantity": 6,
                "sku": "SAMS24U-256",
                "brand": "Samsung",
                "is_featured": True,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=80", "alt_text": "Samsung Galaxy S24 Ultra", "position": 0}
                ]
            },
            {
                "category_slug": "smartphones",
                "name": "iPhone 15 Pro Max 256GB",
                "slug": "iphone-15-pro-max-256gb",
                "short_description": "Le dernier smartphone d'Apple avec châssis en titane et puce A17 Pro.",
                "description": "L'iPhone 15 Pro Max possède un design en titane de qualité aérospatiale, solide et ultra-léger. Zoom optique 5x et bouton Action personnalisable.",
                "price": 6600000.0,
                "compare_at_price": 6900000.0,
                "stock_quantity": 5,
                "sku": "IPH15PM-256",
                "brand": "Apple",
                "is_featured": True,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80", "alt_text": "iPhone 15 Pro Max Titanium", "position": 0}
                ]
            },
            {
                "category_slug": "smartphones",
                "name": "iPhone 15 128GB Bleu",
                "slug": "iphone-15-128gb-bleu",
                "short_description": "Design en verre teinté dans la masse et aluminium, Dynamic Island intégrée.",
                "description": "L'iPhone 15 intègre la Dynamic Island, un objectif principal 48 Mpx pour des photos ultra-haute résolution et le connecteur USB-C universel.",
                "price": 5200000.0,
                "compare_at_price": 5500000.0,
                "stock_quantity": 8,
                "sku": "IPH15-128-BLU",
                "brand": "Apple",
                "is_featured": True,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80", "alt_text": "iPhone 15 Blue", "position": 0}
                ]
            },
            {
                "category_slug": "smartphones",
                "name": "Samsung Galaxy A54 5G 256GB",
                "slug": "samsung-galaxy-a54-5g-256gb",
                "short_description": "Le roi du rapport qualité/prix avec écran Super AMOLED 120Hz.",
                "description": "Le Galaxy A54 5G offre une étanchéité IP67, une grande batterie de 5000 mAh et une triple caméra polyvalente avec stabilisation optique.",
                "price": 2300000.0,
                "compare_at_price": 2500000.0,
                "stock_quantity": 12,
                "sku": "SAM-A54-256",
                "brand": "Samsung",
                "is_featured": False,
                "is_new": False,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop&q=80", "alt_text": "Samsung Galaxy A54", "position": 0}
                ]
            },
            {
                "category_slug": "smartphones",
                "name": "Google Pixel 8 Pro 128GB",
                "slug": "google-pixel-8-pro-128gb",
                "short_description": "La meilleure expérience photo pure Android propulsée par la puce Google Tensor G3.",
                "description": "Écran Super Actua ultra-lumineux, traitement d'image par IA inégalé (Gomme Magique, Meilleure Prise), et 7 ans de mises à jour Android garanties.",
                "price": 4000000.0,
                "stock_quantity": 4,
                "sku": "PIX8P-128",
                "brand": "Google",
                "is_featured": False,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80", "alt_text": "Google Pixel 8 Pro", "position": 0}
                ]
            },
            {
                "category_slug": "smartphones",
                "name": "Xiaomi 13 Pro 5G",
                "slug": "xiaomi-13-pro-5g",
                "short_description": "Appareil photo professionnel signé Leica, charge ultra-rapide 120W.",
                "description": "Co-développé avec Leica, le Xiaomi 13 Pro intègre un capteur photo 1 pouce, un écran 120Hz Dolby Vision et une batterie rechargée à 100% en 19 minutes.",
                "price": 4200000.0,
                "compare_at_price": 4500000.0,
                "stock_quantity": 7,
                "sku": "XIA13P-256",
                "brand": "Xiaomi",
                "is_featured": False,
                "is_new": False,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80", "alt_text": "Xiaomi Smartphone", "position": 0}
                ]
            },

            # --- ORDINATEURS (6 products) ---
            {
                "category_slug": "ordinateurs-et-accessoires",
                "name": "HP ProBook 450 G10",
                "slug": "hp-probook-450-g10",
                "short_description": "PC portable professionnel 15.6 pouces puissant et sécurisé.",
                "description": "Idéal pour les entreprises et professionnels, le HP ProBook 450 G10 intègre un processeur Intel Core i7 de 13e génération, 16 Go de RAM et 512 Go SSD.",
                "price": 6500000.0,
                "compare_at_price": 6900000.0,
                "stock_quantity": 8,
                "sku": "HP-PB450G10",
                "brand": "HP",
                "is_featured": True,
                "is_new": False,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80", "alt_text": "HP ProBook Laptop", "position": 0}
                ]
            },
            {
                "category_slug": "ordinateurs-et-accessoires",
                "name": "MacBook Pro 16 M3 Max",
                "slug": "macbook-pro-16-m3-max",
                "short_description": "Station de travail Apple surpuissante pour créateurs et ingénieurs.",
                "description": "Équipé de la puce M3 Max (CPU 16 cœurs, GPU 40 cœurs), écran Liquid Retina XDR 120Hz et jusqu'à 22 heures d'autonomie exceptionnelle.",
                "price": 24000000.0,
                "compare_at_price": 26000000.0,
                "stock_quantity": 3,
                "sku": "MBP16-M3MAX",
                "brand": "Apple",
                "is_featured": True,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80", "alt_text": "MacBook Pro Space Black", "position": 0}
                ]
            },
            {
                "category_slug": "ordinateurs-et-accessoires",
                "name": "Dell XPS 15 OLED Intel i9",
                "slug": "dell-xps-15-oled-i9",
                "short_description": "Ultrabook haut de gamme avec écran tactile 3.5K OLED et RTX 4060.",
                "description": "Le Dell XPS 15 associe un châssis en aluminium usiné CNC à un magnifique écran OLED 3.5K. Parfait pour le montage vidéo et la conception graphique.",
                "price": 14500000.0,
                "stock_quantity": 4,
                "sku": "DELL-XPS15-I9",
                "brand": "Dell",
                "is_featured": False,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=80", "alt_text": "Dell XPS Laptop", "position": 0}
                ]
            },
            {
                "category_slug": "ordinateurs-et-accessoires",
                "name": "Lenovo ThinkPad X1 Carbon Gen 11",
                "slug": "lenovo-thinkpad-x1-carbon-gen-11",
                "short_description": "Le portable professionnel de référence ultra-léger et ultra-résistant.",
                "description": "Poids de seulement 1.12 kg, châssis renforcé en fibre de carbone, clavier légendaire et sécurité certifiée Intel vPro.",
                "price": 9800000.0,
                "stock_quantity": 5,
                "sku": "LEN-X1C11",
                "brand": "Lenovo",
                "is_featured": True,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&auto=format&fit=crop&q=80", "alt_text": "Lenovo ThinkPad X1 Carbon", "position": 0}
                ]
            },
            {
                "category_slug": "ordinateurs-et-accessoires",
                "name": "ASUS ROG Zephyrus G14 Gaming",
                "slug": "asus-rog-zephyrus-g14-gaming",
                "short_description": "PC portable Gamer compact 14 pouces avec écran Nebula 165Hz et RTX 4070.",
                "description": "Performances de jeu déchaînées grâce au Ryzen 9 et RTX 4070 dans un format transportable au quotidien avec batterie longue durée.",
                "price": 11500000.0,
                "compare_at_price": 12500000.0,
                "stock_quantity": 3,
                "sku": "ASUS-ROG-G14",
                "brand": "Asus",
                "is_featured": False,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&auto=format&fit=crop&q=80", "alt_text": "Asus ROG Gaming Laptop", "position": 0}
                ]
            },
            {
                "category_slug": "ordinateurs-et-accessoires",
                "name": "iPad Air M2 11 pouces 128GB",
                "slug": "ipad-air-m2-11-128gb",
                "short_description": "La puissance de la puce M2 dans un écran Liquid Retina immersif.",
                "description": "Compatible Apple Pencil Pro et Magic Keyboard. Idéal pour la prise de note, le dessin numérique et la productivité en mobilité.",
                "price": 4900000.0,
                "stock_quantity": 7,
                "sku": "IPAD-AIR-M2",
                "brand": "Apple",
                "is_featured": False,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80", "alt_text": "iPad Air Tablet", "position": 0}
                ]
            },

            # --- ROUTEURS & RESEAUX (3 products) ---
            {
                "category_slug": "routeurs-et-solutions-wi-fi",
                "name": "Routeur Wi-Fi TP-Link Archer C6",
                "slug": "tp-link-archer-c6",
                "short_description": "Routeur Gigabit double bande Wi-Fi AC1200 à haute portée.",
                "description": "Le routeur Archer C6 crée un réseau fiable et rapide alimenté par la technologie Wi-Fi AC. 4 antennes externes pour une couverture optimale.",
                "price": 400000.0,
                "compare_at_price": 450000.0,
                "stock_quantity": 15,
                "sku": "TPL-C6",
                "brand": "TP-Link",
                "is_featured": True,
                "is_new": False,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80", "alt_text": "Routeur TP-Link Archer", "position": 0}
                ]
            },
            {
                "category_slug": "routeurs-et-solutions-wi-fi",
                "name": "Routeur 5G CPE Huawei N5368X",
                "slug": "routeur-5g-cpe-huawei",
                "short_description": "Modem Routeur 5G/4G+ très haut débit avec logement carte SIM.",
                "description": "Profitez d'une connexion Internet ultra-rapide jusqu'à 1.6 Gbps grâce à la technologie 5G. Idéal pour les PME et résidences sans fibre optique.",
                "price": 1400000.0,
                "stock_quantity": 9,
                "sku": "HUA-5G-CPE",
                "brand": "Huawei",
                "is_featured": True,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1563770660941-20978e870e26?w=800&auto=format&fit=crop&q=80", "alt_text": "Routeur 5G Huawei", "position": 0}
                ]
            },
            {
                "category_slug": "routeurs-et-solutions-wi-fi",
                "name": "TP-Link Deco X50 Mesh Wi-Fi 6 (Pack de 2)",
                "slug": "tp-link-deco-x50-mesh-wifi-6-pack-de-2",
                "short_description": "Système Mesh Wi-Fi 6 couvant jusqu'à 420 m² sans zone morte.",
                "description": "Éliminez toutes les zones sans Wi-Fi chez vous ou dans vos locaux professionnels avec des vitesses Wi-Fi 6 allant jusqu'à 3000 Mbps.",
                "price": 1450000.0,
                "stock_quantity": 6,
                "sku": "TPL-DECO-X50",
                "brand": "TP-Link",
                "is_featured": False,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80", "alt_text": "TP-Link Deco Mesh", "position": 0}
                ]
            },

            # --- ACCESSOIRES (7 products) ---
            {
                "category_slug": "accessoires-telephone",
                "name": "Écouteurs Apple AirPods Pro 2",
                "slug": "apple-airpods-pro-2",
                "short_description": "Réduction active du bruit 2x plus efficace et boîtier MagSafe USB-C.",
                "description": "Les AirPods Pro 2 offrent une qualité sonore exceptionnelle avec l'Audio spatial personnalisé et l'égalisation adaptative.",
                "price": 1800000.0,
                "compare_at_price": 2000000.0,
                "stock_quantity": 12,
                "sku": "APP-PRO2-USBC",
                "brand": "Apple",
                "is_featured": True,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop&q=80", "alt_text": "Apple AirPods Pro 2", "position": 0}
                ]
            },
            {
                "category_slug": "accessoires-telephone",
                "name": "Casque Sony WH-1000XM5",
                "slug": "casque-sony-wh-1000xm5",
                "short_description": "Le meilleur casque sans fil à réduction de bruit du marché.",
                "description": "Autonomie de 30 heures, microphones multidirectionnels pour des appels limpides et son haute résolution LDAC.",
                "price": 2600000.0,
                "stock_quantity": 6,
                "sku": "SONY-XM5-BLK",
                "brand": "Sony",
                "is_featured": False,
                "is_new": False,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80", "alt_text": "Casque Sony WH-1000XM5", "position": 0}
                ]
            },
            {
                "category_slug": "accessoires-telephone",
                "name": "Apple Watch Ultra 2 Titane 49mm",
                "slug": "apple-watch-ultra-2-titane-49mm",
                "short_description": "La montre de sport et d'aventure ultime avec GPS double fréquence.",
                "description": "Boîtier en titane de 49 mm résistant aux chocs, écran le plus lumineux d'Apple (3000 nits) et autonomie jusqu'à 72 heures en mode économie.",
                "price": 6000000.0,
                "compare_at_price": 6500000.0,
                "stock_quantity": 4,
                "sku": "AW-ULTRA2-49",
                "brand": "Apple",
                "is_featured": True,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=800&auto=format&fit=crop&q=80", "alt_text": "Apple Watch Ultra 2", "position": 0}
                ]
            },
            {
                "category_slug": "accessoires-telephone",
                "name": "Enceinte Bluetooth JBL Charge 5",
                "slug": "enceinte-bluetooth-jbl-charge-5",
                "short_description": "Son Pro Original JBL avec étanchéité IP67 et Powerbank intégrée.",
                "description": "20 heures d'autonomie pour faire la fête partout, résiste à l'eau et à la poussière. Permet de recharger votre smartphone.",
                "price": 1000000.0,
                "stock_quantity": 10,
                "sku": "JBL-CHARGE5",
                "brand": "JBL",
                "is_featured": False,
                "is_new": False,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80", "alt_text": "JBL Charge 5 Speaker", "position": 0}
                ]
            },
            {
                "category_slug": "accessoires-telephone",
                "name": "Chargeur Rapide Anker 65W GaNPrime",
                "slug": "chargeur-anker-65w-gan",
                "short_description": "Chargeur universel 3 ports (2x USB-C + 1x USB-A) pour PC et Smartphones.",
                "description": "Technologie GaNPrime compacte permettant de recharger votre MacBook Pro et votre smartphone simultanément à vitesse maximale.",
                "price": 380000.0,
                "stock_quantity": 20,
                "sku": "ANK-65W-GAN",
                "brand": "Anker",
                "is_featured": False,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80", "alt_text": "Chargeur Anker 65W", "position": 0}
                ]
            },
            {
                "category_slug": "ordinateurs-et-accessoires",
                "name": "Souris Sans Fil Logitech MX Master 3S",
                "slug": "souris-logitech-mx-master-3s",
                "short_description": "Souris ergonomique haute précision avec clics silencieux et défilement MagSpeed.",
                "description": "Capteur 8000 DPI fonctionnant même sur le verre. Idéale pour les développeurs, designers et professionnels exigeants.",
                "price": 850000.0,
                "stock_quantity": 10,
                "sku": "LOG-MX3S",
                "brand": "Logitech",
                "is_featured": False,
                "is_new": False,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80", "alt_text": "Souris Logitech MX Master 3S", "position": 0}
                ]
            },
            {
                "category_slug": "ordinateurs-et-accessoires",
                "name": "Disque Dur Externe SSD SanDisk Extreme 1 To",
                "slug": "ssd-externe-sandisk-extreme-1to",
                "short_description": "SSD portable ultra-rapide NVMe 1050 Mo/s résistant aux chutes et à la pluie.",
                "description": "Transfert de fichiers volumineux en quelques secondes, protection par mot de passe avec chiffrement matériel AES 256 bits.",
                "price": 950000.0,
                "stock_quantity": 15,
                "sku": "SANDISK-1TB-SSD",
                "brand": "SanDisk",
                "is_featured": False,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&auto=format&fit=crop&q=80", "alt_text": "SanDisk Extreme Portable SSD", "position": 0}
                ]
            }
        ]

        for p_data in products_data:
            cat = categories_map[p_data["category_slug"]]
            prod = Product(
                category_id=cat.id,
                name=p_data["name"],
                slug=p_data["slug"],
                short_description=p_data["short_description"],
                description=p_data["description"],
                price=p_data["price"],
                compare_at_price=p_data.get("compare_at_price"),
                stock_quantity=p_data["stock_quantity"],
                sku=p_data["sku"],
                brand=p_data["brand"],
                is_featured=p_data["is_featured"],
                is_new=p_data["is_new"],
                is_active=True
            )
            db.add(prod)
            db.commit()
            db.refresh(prod)

            # Images
            for img_data in p_data.get("images", []):
                img = ProductImage(
                    product_id=prod.id,
                    url=img_data["url"],
                    alt_text=img_data["alt_text"],
                    position=img_data["position"]
                )
                db.add(img)

        # 4 bis. Rayons des affiches : montres, lunettes, casquettes, sacs & divers...
        added = seed_extra_products(db, categories_map)
        print(f"{added} produits des nouveaux rayons ajoutés.")

        # 5. Seed Blog Categories & Posts
        print("Seeding Blog & Tech Guides...")
        db.query(BlogPost).delete()
        db.query(BlogCategory).delete()
        db.commit()

        guide_cat = BlogCategory(name="Guides & conseils", slug="guides-conseils")
        db.add(guide_cat)
        db.commit()
        db.refresh(guide_cat)

        blog_posts = [
            {
                "title": "Comment bien choisir son ordinateur portable en 2026 ?",
                "slug": "comment-bien-choisir-son-ordinateur-portable-2026",
                "excerpt": "Guide d'achat complet sur la RAM, le processeur, l'autonomie et le stockage adapté au climat et besoins en Guinée.",
                "content": "Acheter un ordinateur portable en Guinée nécessite de prendre en compte plusieurs facteurs clés : l'autonomie de la batterie en cas de coupure de courant, la résistance du châssis à la poussière et l'efficacité du système de refroidissement. Pour un usage bureautique intensif, nous recommandons un processeur Intel Core i5/i7 ou Apple M2/M3 avec au minimum 16 Go de mémoire RAM et un SSD NVMe de 512 Go pour garantir une fluidité totale.",
                "cover_image": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80",
                "is_published": True
            },
            {
                "title": "5 astuces pour améliorer la couverture Wi-Fi chez vous",
                "slug": "5-astuces-pour-ameliorer-la-couverture-wifi",
                "excerpt": "Éliminez les zones mortes et profitez au mieux de votre routeur grâce à quelques gestes simples.",
                "content": "Un signal Wi-Fi faible ralentit tous vos appareils. Pour y remédier : 1. Placez votre routeur en hauteur et au centre des locaux. 2. Évitez les obstacles en béton armé. 3. Utilisez la bande 5 GHz, plus rapide, pour les appareils proches. 4. Optez pour un système Wi-Fi Mesh si votre logement a plusieurs étages. 5. Redémarrez votre routeur de temps en temps et gardez-le à jour.",
                "cover_image": "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80",
                "is_published": True
            },
            {
                "title": "Samsung S24 Ultra ou iPhone 15 Pro Max : lequel choisir ?",
                "slug": "samsung-s24-ultra-ou-iphone-15-pro-max",
                "excerpt": "Comparatif détaillé sur l'autonomie, la qualité photo, le système et la valeur de revente en Guinée.",
                "content": "Entre le titane aérospatial de l'iPhone 15 Pro Max et le stylet S Pen couplé aux outils Galaxy AI du Samsung S24 Ultra, le choix dépend de vos priorités. L'iPhone brille en vidéo et intégration de l'écosystème Mac, tandis que le S24 Ultra surpasse en polyvalence photo (zoom 100x) et productivité.",
                "cover_image": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=80",
                "is_published": True
            }
        ]

        for b_data in blog_posts:
            post = BlogPost(
                category_id=guide_cat.id,
                title=b_data["title"],
                slug=b_data["slug"],
                excerpt=b_data["excerpt"],
                content=b_data["content"],
                cover_image=b_data["cover_image"],
                is_published=b_data["is_published"],
                author_id=admin.id if admin else None
            )
            db.add(post)
        db.commit()

        # 6. FAQ de démonstration (créée seulement si elle est vide)
        if db.query(FAQItem).count() == 0:
            faq_items = [
                ("Où se trouve la boutique ?", "Cellou Store est situé au Marché Central de Labé, en face d'OraBank. Nous sommes ouverts 7 jours sur 7."),
                ("Comment passer commande ?", "Ajoutez vos produits au panier puis validez votre commande sur le site, ou écrivez-nous directement sur WhatsApp au +224 629 19 52 03."),
                ("Quels moyens de paiement acceptez-vous ?", "Espèces, Orange Money / Mobile Money et virement bancaire. Les instructions vous sont communiquées après la commande."),
                ("Puis-je récupérer ma commande en boutique ?", "Oui, le retrait en boutique à Labé est gratuit. Pour une livraison, contactez-nous afin d'en convenir ensemble."),
                ("Vos produits sont-ils authentiques ?", "Oui, nos produits sont vérifiés avant la vente. Les conditions de garantie dépendent de chaque produit : demandez-les avant votre achat."),
            ]
            for position, (question, answer) in enumerate(faq_items, start=1):
                db.add(FAQItem(question=question, answer=answer, category="Général", position=position, is_active=True))
            db.commit()

        print("Données de démonstration Cellou Store créées (produits, articles, FAQ).")


    except Exception as e:
        db.rollback()
        print(f"Error during seeding: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
