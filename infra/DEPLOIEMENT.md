# Checklist de mise en production — Cellou Store

## 1. Avant le premier déploiement

- [ ] **Changer le mot de passe du super admin** : l'ancien mot de passe figurait en clair dans
      `backend/seed.py` et reste lisible dans l'historique Git. Considérez-le comme compromis
      (changez-le aussi partout où vous l'auriez réutilisé).
- [ ] Si le dépôt GitHub est public, passez-le en **privé** ou nettoyez l'historique
      (`git filter-repo`), car le mot de passe y est toujours présent.
- [ ] Copier `infra/.env.example` vers `infra/.env` et remplir **toutes** les valeurs :
  - `SECRET_KEY` : `python -c "import secrets; print(secrets.token_urlsafe(48))"`
  - `POSTGRES_PASSWORD` : long et aléatoire
  - `SITE_URL`, `FRONTEND_URL`, `BACKEND_PUBLIC_URL`, `BACKEND_CORS_ORIGINS` : votre domaine
  - `RESEND_API_KEY` (ou SMTP) : **obligatoire**, sinon les e-mails « mot de passe oublié »
    et « confirmation d'adresse » ne partent pas
  - `RECAPTCHA_SECRET` + `RECAPTCHA_SITE_KEY` : recommandé contre le spam
- [ ] L'API refuse de démarrer en production si `SECRET_KEY` ou `POSTGRES_PASSWORD` sont
      laissés aux valeurs par défaut : c'est voulu.

## 2. Lancement

```bash
cd infra
docker compose up -d --build          # migrations appliquées automatiquement au démarrage
docker compose exec backend python seed.py   # crée le super admin à partir de SEED_ADMIN_*
```

Après la création du super admin, vous pouvez vider `SEED_ADMIN_PASSWORD` dans `.env`.
Le seed n'écrase plus jamais un catalogue existant.

## 3. HTTPS (indispensable pour un site e-commerce)

1. Pointez votre domaine vers le serveur.
2. Obtenez un certificat (ex. `certbot certonly --standalone -d votre-domaine.com`).
3. Copiez `fullchain.pem` et `privkey.pem` dans `infra/certs/`.
4. Dans `nginx.conf` : activez la redirection `return 301 https://...` et le bloc `listen 443`.
5. Dans `docker-compose.yml` : décommentez le port `443` et le volume `./certs`.

## 4. Sauvegardes

- Base : `docker compose exec db pg_dump -U $POSTGRES_USER $POSTGRES_DB > backup.sql` (à planifier).
- Images : volume Docker `uploads`.

## 5. Limites connues

- La limitation de tentatives de l'API est en mémoire : gardez **un seul** conteneur backend
  (Nginx applique en plus sa propre limite sur `/api/v1/auth/`).
- Le jeton de session est stocké dans `localStorage` (durée : 24 h). Une migration vers des
  cookies `HttpOnly` renforcerait encore la protection.
