# 📱 AOD Mobile Connect & Tech (AOD-MCT)

<div align="center">

  ![AOD Mobile Connect & Tech Banner](https://img.shields.io/badge/AOD-Mobile_Connect_%26_Tech-0A2540?style=for-the-badge&logo=codeforces&logoColor=white)

  **Plateforme E-Commerce, Vitrine Tech & Panneau d'Administration Multi-Services**

  [![Next.js](https://img.shields.io/badge/Frontend-Next.js_16-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
  [![FastAPI](https://img.shields.io/badge/Backend-FastAPI_0.100+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
  [![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
  [![TailwindCSS](https://img.shields.io/badge/Styling-TailwindCSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
  [![TypeScript](https://img.shields.io/badge/Language-TypeScript_5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Python](https://img.shields.io/badge/Language-Python_3.11+-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
  [![Docker](https://img.shields.io/badge/Deployment-Docker_%26_Nginx-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

  [🚀 Démarrage Rapide](#-d%C3%A9marrage-rapide) • [✨ Fonctionnalités](#-fonctionnalit%C3%A9s) • [🏗 Architecture](#-architecture-technique) • [📚 API Docs](#-documentation-api) • [🐳 Déploiement](#-d%C3%A9ploiement-docker)

</div>

---

## 📖 Présentation du Projet

**AOD Mobile Connect & Tech** est une solution web full-stack haut de gamme conçue spécifiquement pour la présentation, la vente de smartphones & gadgets électroniques, la réservation de services de réparation informatique, ainsi que la gestion administrative centralisée en Guinée (Conakry).

La plateforme intègre une vitrine client ultra-fluide avec prise en charge du mode sombre/clair, des parcours de réservation directe via WhatsApp/Formulaires, et un tableau de bord d'administration complet sécurisé par token JWT.

---

## ✨ Fonctionnalités Clés

### 🛒 Vitrine Client (Public)
- **Catalogue Produits E-Commerce** : Filtres par catégorie, recherche dynamique, fiches détaillées, comparatifs et prix en GNF.
- **Services & Réparations** : Réservation et demande de devis en ligne pour la réparation d'écrans, déblocage, maintenance PC/Smartphones.
- **Offres & Promotions** : Bannière promotionnelle dynamique avec compte à rebours et remises en temps réel.
- **Conversion Directe WhatsApp** : Intégration d'un bouton flottant et de commandes rapides directement acheminées vers WhatsApp Business.
- **Centre d'Aide & FAQ** : Réponses aux questions fréquentes par catégorie avec accordéon interactif.
- **Blog & Actualités Tech** : Articles de conseils, guides d'achat et actualités de la boutique.
- **SEO & Performance** : Optimisation SEO complète (Meta OpenGraph, Sitemap dynamique, Robots.txt, balisage Schema.org JSON-LD).

### 🔐 Panneau d'Administration (Dashboard)
- **Authentification Sécurisée** : Connexion par Token JWT sécurisé (OAuth2 Password Bearer) avec hachage Bcrypt.
- **Gestion du Catalogue (CRUD)** : Ajout, modification et suppression des produits, catégories et promotions.
- **Gestion des Demandes (Leads)** : Suivi et traitement des messages de contact, devis de réparation et requêtes d'assistance.
- **Gestion des Services & FAQ** : Contrôle dynamique du contenu de la FAQ et des prestations proposées.
- **Statistiques & KPIs** : Vue d'ensemble sur le volume de demandes, l'inventaire des produits et les activités récentes.
- **Paramètres Généraux** : Configuration dynamique des coordonnées (Téléphone, WhatsApp, Horaires, Adresse, Devises).

---

## 🏗 Architecture Technique

Le projet adopte une architecture découplée **Client-Serveur (API RESTful)** :

```
                     ┌─────────────────────────────────────────┐
                     │          Utilisateur / Navigateur       │
                     └────────────────────┬────────────────────┘
                                          │
                                   HTTP / HTTPS
                                          │
                     ┌────────────────────▼────────────────────┐
                     │         Nginx Reverse Proxy (80)        │
                     └──────────┬───────────────────┬──────────┘
                                │                   │
             ┌──────────────────▼──┐             ┌──▼──────────────────┐
             │ Next.js Frontend    │             │ FastAPI Backend     │
             │ (React 19 / TS)     │             │ (Python 3.11+)      │
             │ Port: 3000          │             │ Port: 8000          │
             └─────────────────────┘             └──────────┬──────────┘
                                                            │
                                                     SQLAlchemy ORM
                                                            │
                                                 ┌──────────▼──────────┐
                                                 │ PostgreSQL DB       │
                                                 │ Port: 5432          │
                                                 └─────────────────────┘
```

### 🛠 Stack Technologique Detailed

| Composant | Technologie | Description |
| :--- | :--- | :--- |
| **Frontend** | [Next.js 16 App Router](https://nextjs.org/) | Framework React avec rendu côté serveur (SSR) et Turbopack |
| **UI & Styles** | [TailwindCSS v4](https://tailwindcss.com/) + [Framer Motion](https://www.framer.com/motion/) | Interface responsive, animations fluides et thèmes Dark/Light |
| **Icons** | [Lucide React](https://lucide.dev/) | Bibliothèque d'icônes vectorielles modernes |
| **Backend** | [FastAPI](https://fastapi.tiangolo.com/) | Framework Web Python haute performance asynchrone |
| **Base de données** | [PostgreSQL 16](https://www.postgresql.org/) | SGBD Relationnel robuste et évolutif |
| **ORM & Migrations** | [SQLAlchemy](https://www.sqlalchemy.org/) + [Alembic](https://alembic.sqlalchemy.org/) | Mapping objet-relationnel et versionnement du schéma de BD |
| **Sécurité** | PyJWT + Passlib (Bcrypt) | Authentification par jetons JWT avec gestion d'expiration |
| **DevOps & Containers** | Docker + Docker Compose + Nginx | Conteneurisation et Reverse Proxy de production |

---

## 📁 Structure du Projet

```bash
AOD_MCT/
├── 📂 backend/                      # API REST FastAPI (Python)
│   ├── 📂 alembic/                  # Migrations de base de données
│   ├── 📂 app/
│   │   ├── 📂 core/                 # Configuration (.env) & Sécurité (JWT)
│   │   ├── 📂 db/                   # Connexion SQLAlchemy & Session
│   │   ├── 📂 models/               # Modèles de tables PostgreSQL
│   │   ├── 📂 routers/              # Endpoints API REST (Auth, Products, Leads...)
│   │   ├── 📂 schemas/              # Validation Pydantic
│   │   └── main.py                  # Point d'entrée de l'application FastAPI
│   ├── alembic.ini                  # Configuration Alembic
│   ├── requirements.txt             # Dépendances Python
│   ├── seed.py                      # Script d'injection des données initiales
│   └── test_db.py                   # Script de vérification de la BD
│
├── 📂 frontend/                     # Application Frontend Next.js (TypeScript)
│   ├── 📂 app/                      # Pages & Routes (App Router)
│   │   ├── 📂 admin/                # Dashboard Administrateur (Privé)
│   │   ├── 📂 boutique/             # Catalogue produits & fiches
│   │   ├── 📂 services/             # Prestations & réservations
│   │   ├── 📂 blog/                 # Articles & actualités
│   │   ├── 📂 contact/              # Formulaire de contact & géolocalisation
│   │   ├── layout.tsx               # Disposition globale & Thème
│   │   └── page.tsx                 # Page d'accueil principale
│   ├── 📂 components/               # Composants UI réutilisables (Header, Footer, WhatsApp...)
│   ├── 📂 utils/                    # Client API Axios/Fetch & helpers
│   ├── package.json                 # Scripts & dépendances Node
│   └── tsconfig.json                # Configuration TypeScript
│
├── 📂 infra/                        # Infrastructure & Déploiement
│   ├── docker-compose.yml           # Fichier Docker Compose Multi-Services
│   ├── nginx.conf                   # Configuration du Reverse Proxy Nginx
│   └── .env.example                 # Modèle de variables d'environnement
│
├── .gitignore                       # Règles d'exclusion Git
└── README.md                        # Documentation officielle du projet
```

---

## 🚀 Démarrage Rapide (Développement Local)

### Prérequis

Assurez-vous d'avoir installé les outils suivants sur votre machine :
- **Node.js** (v18+) & **npm**
- **Python** (v3.10+)
- **PostgreSQL** (v14+) running sur le port 5432 (ou via Docker)
- **Git**

---

### 1️⃣ Cloner le Dépôt

```bash
git clone https://github.com/oumar2707/AOD-MCT.git
cd AOD-MCT
```

---

### 2️⃣ Configuration du Backend (FastAPI)

1. **Accéder au dossier backend** :
   ```bash
   cd backend
   ```

2. **Créer et activer un environnement virtuel Python** :
   ```bash
   # Windows (PowerShell)
   python -m venv venv
   .\venv\Scripts\activate

   # Linux / macOS
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Installer les dépendances** :
   ```bash
   pip install -r requirements.txt
   ```

4. **Configurer les variables d'environnement** (`.env`) :
   Créer un fichier `.env` dans le dossier `backend` :
   ```env
   PROJECT_NAME="AOD Mobile Connect & Tech"
   ENVIRONMENT=development
   SECRET_KEY="votre_cle_secrete_ultra_securisee"
   FRONTEND_URL=http://localhost:3000
   BACKEND_PUBLIC_URL=http://localhost:8000
   POSTGRES_SERVER=localhost
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=votre_mot_de_passe
   POSTGRES_DB=aod_mct_db
   POSTGRES_PORT=5432

   DEFAULT_WHATSAPP="+224621000000"
   DEFAULT_PHONE="+224621000000"
   DEFAULT_EMAIL="contact@aodmobileconnect.com"
   DEFAULT_CITY="Conakry"
   DEFAULT_ADDRESS="Dixinn, Conakry, Guinée"
   DEFAULT_HOURS="Lundi - Samedi: 8h30 - 19h00"
   DEFAULT_CURRENCY="GNF"
   ```

5. **Exécuter les migrations de base de données** :
   ```bash
   python -m alembic upgrade head
   ```

6. **(Optionnel) Alimenter la base de données avec des données initiales** :
   ```bash
   # Le compte super admin est créé à partir de variables d'environnement (jamais dans le code)
   SEED_ADMIN_EMAIL="vous@exemple.com" SEED_ADMIN_PASSWORD="un-mot-de-passe-long" python seed.py
   ```
   Le catalogue de démonstration n'est injecté que si la table des produits est vide.

7. **Lancer les tests automatisés** :
   ```bash
   pip install -r requirements-dev.txt
   python -m pytest
   ```

8. **Lancer le serveur de développement FastAPI** :
   ```bash
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   > 🌐 L'API est maintenant accessible sur : `http://127.0.0.1:8000`

---

### 3️⃣ Configuration du Frontend (Next.js)

1. **Ouvrir un nouveau terminal et accéder au dossier frontend** :
   ```bash
   cd frontend
   ```

2. **Installer les dépendances Node.js** :
   ```bash
   npm install
   ```

3. **Lancer le serveur de développement Next.js** :
   ```bash
   npm run dev
   ```
   > 🌐 L'application web est désormais disponible sur : `http://localhost:3000`

---

## 📚 Documentation API

La documentation interactive de l'API REST est générée automatiquement par FastAPI :

- 📄 **Swagger UI (Interactive)** : [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- 📑 **ReDoc (Spécification)** : [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

### Principaux Endpoints API

| Méthode | Endpoint | Description | Accès |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Connexion administrateur et génération de Token JWT | Public |
| `GET` | `/api/v1/products/` | Liste des produits avec pagination et filtres | Public |
| `POST` | `/api/v1/products/` | Création d'un nouveau produit | Admin |
| `GET` | `/api/v1/services/` | Liste des prestations de service et réparation | Public |
| `POST` | `/api/v1/leads/` | Envoi d'une demande de devis ou de contact | Public |
| `GET` | `/api/v1/leads/` | Consultation de la liste des demandes reçues | Admin |
| `GET` | `/api/v1/stats/` | Statistiques globales du tableau de bord | Admin |

---

## 🐳 Déploiement Docker (Production)

> 📋 Suivez d'abord la checklist complète : [`infra/DEPLOIEMENT.md`](infra/DEPLOIEMENT.md)
> (secrets, e-mails, HTTPS, sauvegardes).

L'infrastructure du projet supporte un déploiement entièrement conteneurisé avec **Docker Compose** et **Nginx** :

1. **Se positionner dans le dossier d'infrastructure** :
   ```bash
   cd infra
   ```

2. **Créer le fichier de configuration puis lancer les services** :
   ```bash
   cp .env.example .env      # puis remplissez toutes les valeurs
   docker compose up -d --build
   docker compose exec backend python seed.py
   ```
   Pour le développement avec rechargement automatique :
   `docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build`

3. **Vérifier l'état des conteneurs** :
   ```bash
   docker compose ps
   ```

---

## 🤝 Contribution

Les contributions au projet sont les bienvenues ! Pour contribuer :

1. Forkez le projet.
2. Créez votre branche de fonctionnalité (`git checkout -b feature/SuperNouvelleFonctionnalite`).
3. Commitez vos modifications (`git commit -m 'feat: Ajout d'une nouvelle fonctionnalité'`).
4. Pushez vers la branche (`git push origin feature/SuperNouvelleFonctionnalite`).
5. Ouvrez une **Pull Request**.

---

## 📜 Licence & Contact

Développé par **Alpha Oumar Diallo** pour **AOD Mobile Connect & Tech**.

- 📍 **Localisation** : Conakry, Guinée
- 📧 **Email** : `contact@aodmobileconnect.com`
- 💻 **GitHub** : [@oumar2707](https://github.com/oumar2707)

---

<div align="center">
  <sub>Fait avec ❤️ et passion pour la technologie en Guinée 🇬🇳</sub>
</div>
