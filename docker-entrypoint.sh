#!/bin/sh
set -e

# Start the API (which also serves web/dist). This app stores no data, so there is no
# database step.
echo "Starting API on :${PORT:-5000}"
cd /app/apps/api
exec node dist/index.cjs
