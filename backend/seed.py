from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.user import User
from app.models.setting import SiteSetting
from app.models.category import Category
from app.models.product import Product, ProductImage, ProductVariant
from app.models.service import Service
from app.models.faq import FAQItem
from app.models.testimonial import Testimonial
from app.core.security import get_password_hash

def seed_db():
    db: Session = SessionLocal()
    try:
        print("Seeding database...")

        # 1. Create Default Super Admin
        admin_email = "admin@aodmobileconnect.com"
        admin = db.query(User).filter(User.email == admin_email).first()
        if not admin:
            print("Creating super admin user...")
            admin = User(
                email=admin_email,
                hashed_password=get_password_hash("***SUPPRIME***"),
                full_name="Alpha Oumar Diallo",
                role="super_admin",
                is_active=True
            )
            db.add(admin)
            db.commit()
            print("Super admin created: admin@aodmobileconnect.com / ***SUPPRIME***")
        else:
            print("Super admin already exists.")

        # 2. Seed Site Settings
        settings_to_seed = {
            "whatsapp_number": "+224621000000",
            "phone_number": "+224621000000",
            "contact_email": "contact@aodmobileconnect.com",
            "address": "Dixinn, Conakry, Guinée",
            "city": "Conakry",
            "opening_hours": "Lundi - Samedi: 8h30 - 19h00",
            "local_currency": "GNF",
            "facebook_url": "https://facebook.com/aodmobileconnect",
            "instagram_url": "https://instagram.com/aodmobileconnect"
        }

        for key, val in settings_to_seed.items():
            setting = db.query(SiteSetting).filter(SiteSetting.key == key).first()
            if not setting:
                setting = SiteSetting(key=key, value=val)
                db.add(setting)
        db.commit()
        print("Site settings seeded.")

        # 3. Seed Categories
        categories_data = [
            {"name": "Smartphones", "slug": "smartphones", "description": "Téléphones haut de gamme et milieu de gamme"},
            {"name": "Accessoires Téléphone", "slug": "accessoires-telephone", "description": "Coques, verres trempés, chargeurs et écouteurs"},
            {"name": "Ordinateurs & Accessoires", "slug": "ordinateurs-et-accessoires", "description": "PC portables, claviers, souris, écrans"},
            {"name": "Routeurs & Solutions Wi-Fi", "slug": "routeurs-et-solutions-wi-fi", "description": "Matériel réseau et solutions internet haut débit"},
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
        print("Categories seeded.")

        # 4. Seed Services
        services_data = [
            {
                "name": "Maintenance Informatique",
                "slug": "maintenance-informatique",
                "description": "Diagnostic, nettoyage physique et logiciel, réparation de composants matériels et résolution de pannes.",
                "icon": "wrench",
                "price_from": 150000.0,
                "duration_estimate": "1-2 jours",
                "is_featured": True
            },
            {
                "name": "Installation OS (Windows/Linux)",
                "slug": "installation-systeme",
                "description": "Installation propre de Windows 10/11 ou de distributions Linux avec pilotes, mises à jour et utilitaires essentiels.",
                "icon": "monitor",
                "price_from": 100000.0,
                "duration_estimate": "2-4 heures",
                "is_featured": True
            },
            {
                "name": "Configuration Réseaux & Wi-Fi",
                "slug": "configuration-reseau",
                "description": "Installation de routeurs, configuration de répéteurs Wi-Fi, sécurisation de réseau domestique ou d'entreprise.",
                "icon": "wifi",
                "price_from": 250000.0,
                "duration_estimate": "Sur devis",
                "is_featured": True
            },
            {
                "name": "Création de Sites Web & Logiciels",
                "slug": "creation-de-sites-web",
                "description": "Développement de sites vitrines, e-commerce, applications web sur mesure adaptées à vos besoins professionnels.",
                "icon": "code",
                "price_from": 2500000.0,
                "duration_estimate": "1-3 semaines",
                "is_featured": False
            }
        ]

        for s_data in services_data:
            srv = db.query(Service).filter(Service.slug == s_data["slug"]).first()
            if not srv:
                srv = Service(
                    name=s_data["name"],
                    slug=s_data["slug"],
                    description=s_data["description"],
                    icon=s_data["icon"],
                    price_from=s_data["price_from"],
                    duration_estimate=s_data["duration_estimate"],
                    is_featured=s_data["is_featured"],
                    is_active=True
                )
                db.add(srv)
        db.commit()
        print("Services seeded.")

        # 5. Seed Products
        products_data = [
            {
                "category_slug": "smartphones",
                "name": "iPhone 15 Pro Max 256GB",
                "slug": "iphone-15-pro-max-256gb",
                "short_description": "Le dernier smartphone Apple avec châssis en titane et puce A17 Pro.",
                "description": "L'iPhone 15 Pro Max possède un design en titane de qualité aérospatiale, solide et léger. Il est équipé du GPU de classe professionnelle le plus puissant jamais conçu par Apple pour des performances de gaming hors du commun.",
                "price": 16500000.0,
                "compare_at_price": 17500000.0,
                "stock_quantity": 5,
                "sku": "IPH15PM-256",
                "brand": "Apple",
                "is_featured": True,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600", "alt_text": "iPhone 15 Pro Max Face", "position": 0}
                ],
                "variants": [
                    {"attribute_name": "Couleur", "value": "Titane Naturel", "price_modifier": 0, "stock": 3},
                    {"attribute_name": "Couleur", "value": "Bleu Titane", "price_modifier": 0, "stock": 2}
                ]
            },
            {
                "category_slug": "smartphones",
                "name": "Samsung Galaxy S24 Ultra",
                "slug": "samsung-galaxy-s24-ultra",
                "short_description": "Smartphone haut de gamme Samsung avec IA intégrée et stylet S Pen.",
                "description": "Le Galaxy S24 Ultra est le fleuron de Samsung, doté d'un capteur de 200 Mpx, de fonctionnalités d'intelligence artificielle avancées (Galaxy AI), d'un écran plat extrêmement lumineux et de performances exceptionnelles grâce au processeur Snapdragon 8 Gen 3.",
                "price": 15800000.0,
                "stock_quantity": 4,
                "sku": "SAMS24U-256",
                "brand": "Samsung",
                "is_featured": True,
                "is_new": True,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600", "alt_text": "Samsung Galaxy S24 Ultra", "position": 0}
                ],
                "variants": [
                    {"attribute_name": "Couleur", "value": "Noir Titanium", "price_modifier": 0, "stock": 2},
                    {"attribute_name": "Couleur", "value": "Gris Titanium", "price_modifier": 0, "stock": 2}
                ]
            },
            {
                "category_slug": "ordinateurs-et-accessoires",
                "name": "HP ProBook 450 G10",
                "slug": "hp-probook-450-g10",
                "short_description": "Ordinateur portable professionnel 15.6 pouces pour entreprise.",
                "description": "Idéal pour les professionnels, le HP ProBook 450 G10 offre durabilité, sécurité et performances élevées. Équipé d'un processeur Intel Core i5 de 13e génération, de 16 Go de RAM et d'un SSD de 512 Go.",
                "price": 9500000.0,
                "compare_at_price": 10500000.0,
                "stock_quantity": 8,
                "sku": "HP-PB450G10",
                "brand": "HP",
                "is_featured": True,
                "is_new": False,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600", "alt_text": "HP ProBook 450", "position": 0}
                ],
                "variants": [
                    {"attribute_name": "RAM", "value": "16 Go", "price_modifier": 0, "stock": 5},
                    {"attribute_name": "RAM", "value": "32 Go", "price_modifier": 1200000.0, "stock": 3}
                ]
            },
            {
                "category_slug": "routeurs-et-solutions-wi-fi",
                "name": "Routeur Wi-Fi TP-Link Archer C6",
                "slug": "tp-link-archer-c6",
                "short_description": "Routeur Gigabit double bande Wi-Fi AC1200.",
                "description": "Le routeur Archer C6 crée un réseau fiable et rapide, alimenté par la technologie Wi-Fi 802.11ac. La bande 2.4 GHz offre des vitesses allant jusqu'à 300 Mbps pour les tâches simples, tandis que la bande 5 GHz offre jusqu'à 867 Mbps.",
                "price": 650000.0,
                "stock_quantity": 15,
                "sku": "TPL-C6",
                "brand": "TP-Link",
                "is_featured": False,
                "is_new": False,
                "images": [
                    {"url": "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600", "alt_text": "Routeur TP-Link Archer C6", "position": 0}
                ]
            }
        ]

        for p_data in products_data:
            prod = db.query(Product).filter(Product.slug == p_data["slug"]).first()
            if not prod:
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

                # Add images
                for img_data in p_data.get("images", []):
                    img = ProductImage(
                        product_id=prod.id,
                        url=img_data["url"],
                        alt_text=img_data["alt_text"],
                        position=img_data["position"]
                    )
                    db.add(img)

                # Add variants
                for var_data in p_data.get("variants", []):
                    var = ProductVariant(
                        product_id=prod.id,
                        attribute_name=var_data["attribute_name"],
                        value=var_data["value"],
                        price_modifier=var_data["price_modifier"],
                        stock=var_data["stock"]
                    )
                    db.add(var)
                db.commit()
        print("Products and variants seeded.")

        # 6. Seed FAQ Items
        faq_data = [
            {"question": "Proposez-vous la livraison à domicile ?", "answer": "Oui, nous livrons partout à Conakry et dans les principales villes de l'intérieur sur devis. La livraison est rapide et sécurisée.", "category": "Livraison", "position": 0},
            {"question": "Quels sont vos moyens de paiement acceptés ?", "answer": "N'ayant pas de paiement direct en ligne pour le moment, nous acceptons le paiement en espèces lors du retrait en magasin, le paiement mobile (Orange Money, Mobile Money) ainsi que les virements bancaires lors de la signature du devis.", "category": "Paiement", "position": 1},
            {"question": "Vos matériels informatiques sont-ils garantis ?", "answer": "Tous nos équipements neufs (smartphones, ordinateurs) bénéficient d'une garantie constructeur ou magasin allant de 6 à 12 mois. Les accessoires sont vérifiés sur place.", "category": "Garantie", "position": 2},
            {"question": "Combien de temps prend un diagnostic de maintenance ?", "answer": "Un diagnostic standard prend généralement entre 2 et 4 heures. Après validation du devis par le client, l'intervention est réalisée dans un délai de 24h à 48h.", "category": "Services", "position": 3},
        ]

        for faq_val in faq_data:
            item = db.query(FAQItem).filter(FAQItem.question == faq_val["question"]).first()
            if not item:
                item = FAQItem(
                    question=faq_val["question"],
                    answer=faq_val["answer"],
                    category=faq_val["category"],
                    position=faq_val["position"],
                    is_active=True
                )
                db.add(item)
        db.commit()
        print("FAQ items seeded.")

        # 7. Seed Testimonials
        testimonials_data = [
            {"client_name": "Mamadou Sylla", "rating": 5, "comment": "Excellent service ! J'ai acheté mon routeur TP-Link ici et ils m'ont aidé à le configurer gratuitement à distance. Je recommande vivement.", "is_approved": True},
            {"client_name": "Fatoumata Barry", "rating": 5, "comment": "J'ai déposé mon PC portable pour une maintenance logicielle (réinstallation complète). Le travail a été fait en quelques heures, très professionnel !", "is_approved": True},
            {"client_name": "Amadou Diallo", "rating": 4, "comment": "Très bon accueil, matériel de qualité. Le devis a été envoyé rapidement sur WhatsApp.", "is_approved": True},
        ]

        for t_val in testimonials_data:
            testi = db.query(Testimonial).filter(Testimonial.client_name == t_val["client_name"]).first()
            if not testi:
                testi = Testimonial(
                    client_name=t_val["client_name"],
                    rating=t_val["rating"],
                    comment=t_val["comment"],
                    is_approved=t_val["is_approved"]
                )
                db.add(testi)
        db.commit()
        print("Testimonials seeded.")

        print("Database seeding completed successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error during seeding: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
