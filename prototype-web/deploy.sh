#!/bin/sh

set -eu

cd "$(dirname "$0")"

echo "[reGoggles] Building the prototype image from the latest source..."
docker compose build

echo "[reGoggles] Replacing the running container..."
docker compose up -d --force-recreate --remove-orphans

echo "[reGoggles] Deployment status:"
docker compose ps
