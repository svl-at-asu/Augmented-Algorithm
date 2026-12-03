#!/bin/sh
set -e

echo "Waiting for PostgreSQL..."
python - <<'PY'
import os
import time
import psycopg2

database_url = os.environ["DATABASE_URL"]

for attempt in range(60):
    try:
        conn = psycopg2.connect(database_url)
        conn.close()
        print("PostgreSQL is ready.")
        break
    except Exception as exc:
        print(f"PostgreSQL not ready yet ({attempt + 1}/60): {exc}")
        time.sleep(2)
else:
    raise SystemExit("Could not connect to PostgreSQL.")
PY

echo "Initializing database tables..."
python app/init_db.py

echo "Starting FastAPI..."
exec uvicorn main:app --app-dir app --host 0.0.0.0 --port 8000 --reload --log-config app/log_config.yaml
