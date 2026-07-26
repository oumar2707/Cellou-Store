import psycopg2
import os

os.environ["PGCLIENTENCODING"] = "utf-8"

passwords_to_try = [
    "postgres",
    "admin",
    "root",
    "1234",
    "123456",
    "12345678",
    "password",
    "aod_mct",
    "aodmobile",
    "",
]

def test():
    for pw in passwords_to_try:
        try:
            print(f"Trying password: '{pw}'...")
            conn = psycopg2.connect(
                user="postgres",
                password=pw,
                host="localhost",
                port="5432",
                database="postgres",
                connect_timeout=2
            )
            print(f"SUCCESS! Password is: '{pw}'")
            conn.close()
            return
        except UnicodeDecodeError:
            # Rejection implies wrong password
            print("Rejected (wrong password).")
        except Exception as e:
            print(f"Other error: {e}")

if __name__ == "__main__":
    test()
