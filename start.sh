#!/bin/sh
set -e

echo "Starting News Aggregator..."

# Start backend in background
cd /app/backend-node
node server.js &
BACKEND_PID=$!

# Start nginx in foreground
nginx -g 'daemon off;' &
NGINX_PID=$!

# Wait for any process to exit
wait -n

# Exit with status of process that exited first
exit $?
