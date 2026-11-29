#!/usr/bin/env bash
# ---------------------------------------------------------------
# run_backend.sh — set up and start the FraudSense API
# ---------------------------------------------------------------
set -e
cd "$(dirname "$0")/backend"

PYTHON="${PYTHON:-python3}"
VENV=".venv"

if [ ! -x "$VENV/bin/python" ]; then
  echo "[1/3] Creating Python virtual environment..."
  "$PYTHON" -m venv "$VENV"
fi

echo "[2/3] Installing Python dependencies..."
"$VENV/bin/python" -m pip install -r requirements.txt

if [ ! -f models/model.joblib ]; then
  echo "[3/3] No trained model found - training now..."
  "$VENV/bin/python" train.py
else
  echo "[3/3] Trained model found - skipping training."
  echo "      (delete backend/models/ and re-run to retrain)"
fi

echo "Starting API on http://localhost:5000  (docs at /docs)"
exec "$VENV/bin/python" main.py
