#!/bin/sh
# Hosting platforms mount the data disk owned by root. Fix that, then drop privileges.
set -e
APP_USER="${APP_USER:-node}"
if [ "$(id -u)" = "0" ]; then
  DIR="${DATA_DIR:-/data}"
  mkdir -p "$DIR"
  chown -R "$APP_USER:$APP_USER" "$DIR"
  exec setpriv --reuid="$APP_USER" --regid="$APP_USER" --init-groups "$@"
fi
exec "$@"
