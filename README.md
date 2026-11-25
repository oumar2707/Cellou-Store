# Cellou Store

Site e-commerce de **Cellou Store**, boutique de téléphones et d'accessoires située au Marché Central de Labé (Guinée), en face d'OraBank.

> Achetez • Profitez • Restez Connecté !

**Démo :** _lien à venir_ · [celloustore.com](https://celloustore.com)

<!-- Captures d'écran : ajouter les images dans docs/captures/ puis décommenter
![Accueil](docs/captures/accueil.png)
![Fiche produit](docs/captures/fiche-produit.png)
![Back-office](docs/captures/admin.png)
-->

## Fonctionnalités

**Boutique**
- Catalogue par rayons : téléphones, accessoires, montres, lunettes, casquettes, sacs, ordinateurs, réseau
- Fiche produit avec variantes, avis clients et commande directe sur WhatsApp
- Panier, codes promo vérifiés par le serveur, commande avec ou sans compte
- Espace client : profil, adresses, favoris, historique des commandes et des demandes
- Formulaires de contact et de devis, newsletter, FAQ, blog
- Thème clair / sombre, interface pensée d'abord pour le mobile
- Assistant de questions-réponses (adresse, paiement, produits en stock)

**Back-office**
- Tableau de bord (ventes, commandes, clients, ruptures de stock)
- Gestion des produits, catégories, marques, stocks, commandes et clients
- Coupons, bannières, avis, FAQ, blog, demandes de devis
- Coordonnées de la boutique modifiables depuis les paramètres
- Rôles (super admin, admin, gestionnaire, éditeur) et journal d'audit

**Sécurité**
- Prix, remises et stock recalculés côté serveur à chaque commande
- Mots de passe hachés (bcrypt), sessions JWT, vérification de l'adresse e-mail
- Limitation des tentatives de connexion et des formulaires
- Contenu HTML du blog nettoyé, fichiers téléversés contrôlés

## Stack technique

| Partie | Technologies |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion |
| Backend | Python 3.11+, FastAPI, SQLAlchemy 2, Alembic, Pydantic |
| Base de données | PostgreSQL (Neon en production) |
| Services | Cloudinary (images), Resend (e-mails), reCAPTCHA v3 |
| Hébergement prévu | Vercel (frontend), Render (API), Neon (base) |

## Structure

```
AOD-MCT/
├── backend/            API FastAPI
│   ├── app/
│   │   ├── core/       configuration, sécurité, limitation de débit
│   │   ├── models/     modèles SQLAlchemy
│   │   ├── routers/    routes de l'API
│   │   ├── schemas/    validation Pydantic
│   │   └── services/   e-mails, prix, images
│   ├── alembic/        migrations
│   ├── scripts/        outils (vérification de la base)
│   ├── tests/          tests pytest
│   ├── seed.py         données de démonstration
│   └── seed_extra.py   rayons et produits supplémentaires
├── frontend/           site Next.js
│   ├── app/            pages (boutique, compte, admin…)
│   ├── components/     composants partagés
│   ├── public/         images (produits, marque)
│   └── utils/          accès à l'API, configuration
└── infra/              configuration Docker / Nginx (optionnelle)
```

## Installation locale

Prérequis : Node.js 20+, Python 3.11+, PostgreSQL 14+.

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Linux / macOS
pip install -r requirements-dev.txt
```

Créer un fichier `backend/.env` :

```env
ENVIRONMENT=development
SECRET_KEY=une_cle_longue_et_aleatoire
POSTGRES_SERVER=localhost
POSTGRES_USER=postgres
POSTGRES_PASSWORD=votre_mot_de_passe
POSTGRES_DB=aod_mct_db
FRONTEND_URL=http://localhost:3000
BACKEND_PUBLIC_URL=http://localhost:8000
```

Puis :

```bash
python scripts/check_db.py              # vérifie la connexion et crée la base
python -m alembic upgrade head          # crée les tables
SEED_ADMIN_EMAIL=vous@exemple.com SEED_ADMIN_PASSWORD=mot-de-passe-long python seed.py
python -m uvicorn app.main:app --reload --port 8000
```

L'API est disponible sur http://localhost:8000 et sa documentation sur http://localhost:8000/docs.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Le site est disponible sur http://localhost:3000 et le back-office sur http://localhost:3000/admin/login.

## Variables d'environnement

**Backend**

| Variable | Rôle |
| --- | --- |
| `ENVIRONMENT` | `development` ou `production` |
| `SECRET_KEY` | Clé de signature des sessions (obligatoire en production) |
| `DATABASE_URL` | URL PostgreSQL complète (Neon), sinon `POSTGRES_*` |
| `BACKEND_CORS_ORIGINS` | Domaines autorisés, séparés par des virgules |
| `FRONTEND_URL` | Adresse du site (liens des e-mails) |
| `BACKEND_PUBLIC_URL` | Adresse publique de l'API |
| `RESEND_API_KEY` | Envoi des e-mails (mot de passe oublié, confirmation) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Stockage des images |
| `RECAPTCHA_SECRET` | Protection anti-spam des formulaires |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Premier compte administrateur |

**Frontend**

| Variable | Rôle |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Adresse de l'API (ex. `https://api.celloustore.com/api/v1`) |
| `NEXT_PUBLIC_SITE_URL` | Adresse publique du site |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | Clé publique reCAPTCHA (facultatif) |

## Tests et qualité

```bash
cd backend && python -m pytest       # tests de l'API
cd frontend && npm run lint          # lint
cd frontend && npm run build         # build de production
```

## API

Documentation interactive : `/docs` (désactivée en production). Principales routes, préfixées par `/api/v1` :

| Méthode | Route | Accès |
| --- | --- | --- |
| `POST` | `/auth/login`, `/auth/register` | Public |
| `GET` | `/products/`, `/products/{slug}` | Public |
| `POST` | `/orders/` | Public |
| `GET` | `/coupons/validate` | Public |
| `POST` | `/assistant/query` | Public |
| `GET` | `/account/orders` | Client connecté |
| `GET` | `/products/admin/all`, `/stats/` | Équipe |

## Auteur

Alpha Oumar Diallo, Cellou Store, Marché Central, Labé (Guinée)
Contact : dialoalphoumar021@gmail.com · +224 629 19 52 03 / +224 622 37 33 31

Projet personnel, tous droits réservés.
