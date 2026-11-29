#!/usr/bin/env bash
# ---------------------------------------------------------------
# run_frontend.sh — install deps and start the React dev server
# ---------------------------------------------------------------
set -e
cd "$(dirname "$0")/frontend"

if [ ! -d node_modules ]; then
  echo "[1/2] Installing npm dependencies..."
  npm ci
else
  echo "[1/2] node_modules found - skipping install."
fi

echo "[2/2] Starting frontend on http://localhost:5173"
echo "      (make sure the backend is running on port 5000)"
VITE_API_URL="${VITE_API_URL:-http://localhost:5000}" exec npm run dev
