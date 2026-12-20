#!/usr/bin/env bash
# Portable one-time installer for host Nginx + Certbot custom-domain automation.
# Works on any Linux VPS running Nginx, Certbot, systemd, and zxcrunet via Docker Compose.
#
# Usage:
#   sudo COMPOSE_DIR=/opt/zxcrunet CERTBOT_EMAIL=admin@example.com ./install.sh
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
    echo "ERROR: Please run as root (e.g. sudo ./install.sh)." >&2
    exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

COMPOSE_DIR="${COMPOSE_DIR:-/opt/zxcrunet}"
UPSTREAM_URL="${UPSTREAM_URL:-http://127.0.0.1:8089}"
NGINX_CUSTOM_DIR="${NGINX_CUSTOM_DIR:-/etc/nginx/zxcrunet-custom}"
NGINX_CONF_D_FILE="${NGINX_CONF_D_FILE:-/etc/nginx/conf.d/00-zxcrunet-custom-domains.conf}"
ACME_WEBROOT="${ACME_WEBROOT:-/var/www/certbot}"
CERTBOT_EMAIL="${CERTBOT_EMAIL:-}"
LISTEN_IPV6="${LISTEN_IPV6:-auto}"
INSTALL_DEFAULT_SERVER="${INSTALL_DEFAULT_SERVER:-auto}"
ENV_FILE="/etc/default/zxcrunet-domains"

for bin in nginx certbot systemctl docker; do
    if ! command -v "$bin" >/dev/null 2>&1; then
        echo "ERROR: Required command '$bin' not found." >&2
        exit 1
    fi
done

use_ipv6=0
case "$LISTEN_IPV6" in
    true|1|yes) use_ipv6=1 ;;
    false|0|no) use_ipv6=0 ;;
    *)
        if [ -f /proc/net/if_inet6 ] && [ -s /proc/net/if_inet6 ]; then
            use_ipv6=1
        fi
        ;;
esac

nginx_ver="$(nginx -v 2>&1 | sed -n 's/.*nginx\/\([0-9][0-9.]*\).*/\1/p')"
supports_reject_handshake=0
if [ -n "$nginx_ver" ]; then
    if [ "$(printf '%s\n1.19.4\n' "$nginx_ver" | sort -V | head -n1)" = "1.19.4" ]; then
        supports_reject_handshake=1
    fi
fi

mkdir -p "$NGINX_CUSTOM_DIR" "$ACME_WEBROOT" /var/lib/zxcrunet-domains/retry

# Install sync script and systemd units.
install -m 0755 "$SCRIPT_DIR/zxcrunet-sync-domains.sh" /usr/local/sbin/zxcrunet-sync-domains.sh
install -m 0644 "$SCRIPT_DIR/zxcrunet-domains.service" /etc/systemd/system/zxcrunet-domains.service
install -m 0644 "$SCRIPT_DIR/zxcrunet-domains.timer" /etc/systemd/system/zxcrunet-domains.timer

if [ ! -f "$ENV_FILE" ]; then
    cat > "$ENV_FILE" <<EOF
# Configuration for /usr/local/sbin/zxcrunet-sync-domains.sh
COMPOSE_DIR=${COMPOSE_DIR}
UPSTREAM_URL=${UPSTREAM_URL}
NGINX_CUSTOM_DIR=${NGINX_CUSTOM_DIR}
ACME_WEBROOT=${ACME_WEBROOT}
CERTBOT_EMAIL=${CERTBOT_EMAIL}
LISTEN_IPV6=${LISTEN_IPV6}
RETRY_BACKOFF_SECONDS=300
EOF
    chmod 0644 "$ENV_FILE"
    echo "Created $ENV_FILE"
else
    echo "Keeping existing $ENV_FILE (edit it manually if paths changed)."
fi

# Check whether any *other* enabled Nginx config already defines default_server or server_names_hash_bucket_size.
has_other_default_80=0
has_other_default_443=0
has_hash_bucket=0

for search_path in /etc/nginx/nginx.conf /etc/nginx/conf.d /etc/nginx/sites-enabled; do
    [ -e "$search_path" ] || continue
    if grep -rnE '^\s*listen\s+(\[::\]:)?80\b[^;]*default_server' "$search_path" 2>/dev/null | grep -v "^${NGINX_CONF_D_FILE}:" | grep -q .; then
        has_other_default_80=1
    fi
    if grep -rnE '^\s*listen\s+(\[::\]:)?443\b[^;]*default_server' "$search_path" 2>/dev/null | grep -v "^${NGINX_CONF_D_FILE}:" | grep -q .; then
        has_other_default_443=1
    fi
    if grep -rnE '^\s*server_names_hash_bucket_size\b' "$search_path" 2>/dev/null | grep -v "^${NGINX_CONF_D_FILE}:" | grep -q .; then
        has_hash_bucket=1
    fi
done

backup_conf=""
if [ -f "$NGINX_CONF_D_FILE" ]; then
    backup_conf="$(mktemp)"
    cp -a "$NGINX_CONF_D_FILE" "$backup_conf"
fi

{
    echo "# Managed by zxcrunet infra/host-nginx/install.sh"
    echo "# Isolates unknown hosts from sibling sites and includes auto-generated custom domain vhosts."
    echo ""
    if [ "$has_hash_bucket" -eq 0 ]; then
        echo "server_names_hash_bucket_size 128;"
        echo ""
    fi

    if [ "$INSTALL_DEFAULT_SERVER" != "false" ] && [ "$has_other_default_80" -eq 0 ]; then
        echo "server {"
        echo "    listen 80 default_server;"
        if [ "$use_ipv6" -eq 1 ]; then
            echo "    listen [::]:80 default_server;"
        fi
        echo "    server_name _;"
        echo "    server_tokens off;"
        echo ""
        echo "    location ^~ /.well-known/acme-challenge/ {"
        echo "        root ${ACME_WEBROOT};"
        echo "        default_type \"text/plain\";"
        echo "    }"
        echo ""
        echo "    location / {"
        echo "        return 404;"
        echo "    }"
        echo "}"
        echo ""
    elif [ "$has_other_default_80" -eq 1 ]; then
        echo "# Skipped port 80 default_server (another config already defines it)."
        echo "# Make sure that default_server serves /.well-known/acme-challenge/ from ${ACME_WEBROOT}."
        echo ""
    fi

    if [ "$INSTALL_DEFAULT_SERVER" != "false" ] && [ "$has_other_default_443" -eq 0 ] && [ "$supports_reject_handshake" -eq 1 ]; then
        echo "server {"
        echo "    listen 443 ssl default_server;"
        if [ "$use_ipv6" -eq 1 ]; then
            echo "    listen [::]:443 ssl default_server;"
        fi
        echo "    server_name _;"
        echo "    ssl_reject_handshake on;"
        echo "}"
        echo ""
    elif [ "$has_other_default_443" -eq 1 ]; then
        echo "# Skipped port 443 default_server (another config already defines it)."
        echo ""
    fi

    echo "include ${NGINX_CUSTOM_DIR}/*.conf;"
} > "$NGINX_CONF_D_FILE"

if ! nginx -t; then
    echo "ERROR: nginx -t failed after writing $NGINX_CONF_D_FILE; rolling back." >&2
    if [ -n "$backup_conf" ]; then
        mv "$backup_conf" "$NGINX_CONF_D_FILE"
    else
        rm -f "$NGINX_CONF_D_FILE"
    fi
    exit 1
fi
[ -n "$backup_conf" ] && rm -f "$backup_conf"

systemctl reload nginx
systemctl daemon-reload
systemctl enable --now zxcrunet-domains.timer

echo "Running initial domain sync..."
/usr/local/sbin/zxcrunet-sync-domains.sh

echo "Done! Check status with: systemctl status zxcrunet-domains.timer"
