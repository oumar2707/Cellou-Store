"""Vérifie la connexion PostgreSQL et crée la base si elle n'existe pas.
Usage, depuis le dossier backend : python scripts/check_db.py"""
import os
import sys

import psycopg
from psycopg import sql

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.core.config import settings  # noqa: E402

def setup_database():
    db_user = settings.POSTGRES_USER
    db_pass = settings.POSTGRES_PASSWORD
    db_host = settings.POSTGRES_SERVER
    db_port = settings.POSTGRES_PORT
    db_name = settings.POSTGRES_DB

    print(f"Connecting to host={db_host}, user={db_user}, db=postgres to verify '{db_name}' exists...")
    try:
        conn = psycopg.connect(
            user=db_user,
            password=db_pass,
            host=db_host,
            port=db_port,
            dbname="postgres",
            autocommit=True,
        )
        cursor = conn.cursor()
        
        cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = %s", (db_name,))
        exists = cursor.fetchone()
        
        if not exists:
            print(f"Database '{db_name}' does not exist. Creating...")
            cursor.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(db_name)))
            print(f"Database '{db_name}' created successfully!")
        else:
            print(f"Database '{db_name}' already exists.")
            
        cursor.close()
        conn.close()
        
        print(f"Verifying connection directly to database '{db_name}'...")
        conn_target = psycopg.connect(
            user=db_user,
            password=db_pass,
            host=db_host,
            port=db_port,
            dbname=db_name
        )
        print(f"SUCCESS: Connected to '{db_name}' database successfully!")
        conn_target.close()
        
    except Exception as e:
        print("ERROR: Connection failed.")
        try:
            import os
            os.environ["PGCLIENTENCODING"] = "utf-8"
            err_str = str(e).encode('ascii', errors='replace').decode('ascii')
            print(f"Details: {err_str}")
        except Exception:
            print(f"Details (repr): {repr(e)}")

if __name__ == "__main__":
    setup_database()
