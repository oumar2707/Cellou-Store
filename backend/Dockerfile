FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Exécution sans privilèges root
RUN useradd --create-home --uid 1000 appuser \
    && mkdir -p /app/uploads \
    && chown -R appuser:appuser /app/uploads
USER appuser

EXPOSE 8000

# 1. Applique les migrations, 2. démarre l'API.
# --proxy-headers : l'IP réelle du visiteur est lue dans X-Forwarded-For (envoyé par Nginx),
# indispensable pour la limitation de tentatives. Un seul worker : le limiteur est en mémoire.
CMD ["sh", "-c", "alembic upgrade head && exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers --forwarded-allow-ips='*'"]
