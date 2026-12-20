#!/usr/bin/env bash
# Syncs verified/active custom domains from zxcrunet into host Nginx + Certbot.
# Portable across Linux VPS hosts; configure via /etc/default/zxcrunet-domains.
set -euo pipefail

ENV_FILE="${ZXCRUNET_DOMAINS_ENV:-/etc/default/zxcrunet-domains}"
if [ -f "$ENV_FILE" ]; then
    # shellcheck disable=SC1090
    source "$ENV_FILE"
fi

COMPOSE_DIR="${COMPOSE_DIR:-/opt/zxcrunet}"
UPSTREAM_URL="${UPSTREAM_URL:-http://127.0.0.1:8089}"
NGINX_CUSTOM_DIR="${NGINX_CUSTOM_DIR:-/etc/nginx/zxcrunet-custom}"
ACME_WEBROOT="${ACME_WEBROOT:-/var/www/certbot}"
CERTBOT_EMAIL="${CERTBOT_EMAIL:-}"
LISTEN_IPV6="${LISTEN_IPV6:-auto}"
RETRY_BACKOFF_SECONDS="${RETRY_BACKOFF_SECONDS:-300}"
CERTBOT_BIN="${CERTBOT_BIN:-certbot}"
NGINX_BIN="${NGINX_BIN:-nginx}"
LETSENCRYPT_DIR="${LETSENCRYPT_DIR:-/etc/letsencrypt}"
STATE_DIR="${STATE_DIR:-/var/lib/zxcrunet-domains}"
LOCK_FILE="${LOCK_FILE:-/run/zxcrunet-sync-domains.lock}"

log() {
    printf '[zxcrunet-domains] %s\n' "$*" >&2
}

# Prevent overlapping runs.
mkdir -p "$(dirname "$LOCK_FILE")" "$NGINX_CUSTOM_DIR" "$ACME_WEBROOT" "$STATE_DIR/retry"
exec 9>"$LOCK_FILE"
if ! flock -n 9; then
    log "Another sync is already running; skipping."
    exit 0
fi

# Detect IPv6 availability when set to auto.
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

# Detect Nginx >= 1.25.1 for `http2 on;` directive vs legacy `listen 443 ssl http2;`.
use_http2_directive=0
nginx_ver="$("$NGINX_BIN" -v 2>&1 | sed -n 's/.*nginx\/\([0-9][0-9.]*\).*/\1/p')"
if [ -n "$nginx_ver" ]; then
    if [ "$(printf '%s\n1.25.1\n' "$nginx_ver" | sort -V | head -n1)" = "1.25.1" ]; then
        use_http2_directive=1
    fi
fi

# Fetch verified and active custom domains from the zxcrunet stack without exposing extra ports.
fetch_serving_domains() {
    local output rc
    set +e
    output="$(cd "$COMPOSE_DIR" && docker compose exec -T api python -m zxcrunet.cli domains serving 2>/dev/null)"
    rc=$?
    set -e
    if [ "$rc" -eq 0 ]; then
        printf '%s\n' "$output"
        return 0
    fi

    # Graceful fallback for deployments running an older api image before the CLI subcommand existed.
    local pg_user="zxc" pg_db="zxc"
    if [ -f "$COMPOSE_DIR/.env" ]; then
        local env_user env_db
        env_user="$(grep -E '^POSTGRES_USER=' "$COMPOSE_DIR/.env" | tail -n1 | cut -d= -f2- | tr -d '"\r' || true)"
        env_db="$(grep -E '^POSTGRES_DB=' "$COMPOSE_DIR/.env" | tail -n1 | cut -d= -f2- | tr -d '"\r' || true)"
        [ -n "$env_user" ] && pg_user="$env_user"
        [ -n "$env_db" ] && pg_db="$env_db"
    fi
    (
        cd "$COMPOSE_DIR"
        docker compose exec -T postgres psql -U "$pg_user" -d "$pg_db" -t -A \
            -c "SELECT host FROM custom_domains WHERE status IN ('verified', 'active') ORDER BY host;"
    )
}

is_valid_host() {
    local h="$1"
    [ "${#h}" -ge 3 ] && [ "${#h}" -le 253 ] \
        && [[ "$h" =~ ^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$ ]]
}

has_certbot_account() {
    find "$LETSENCRYPT_DIR/accounts" -name regr.json -print -quit 2>/dev/null | grep -q .
}

issue_certificate() {
    local host="$1"
    local retry_file="$STATE_DIR/retry/$host"
    local now
    now="$(date +%s)"

    if [ -f "$retry_file" ]; then
        local last_fail
        last_fail="$(cat "$retry_file" 2>/dev/null || echo 0)"
        if [ $((now - last_fail)) -lt "$RETRY_BACKOFF_SECONDS" ]; then
            log "Skipping certbot for $host (retry backoff active)."
            return 1
        fi
    fi

    local -a args=(
        certonly
        --webroot -w "$ACME_WEBROOT"
        -d "$host"
        --non-interactive
        --agree-tos
        --keep-until-expiring
        --deploy-hook "systemctl reload nginx"
    )

    if [ -n "$CERTBOT_EMAIL" ]; then
        args+=(--email "$CERTBOT_EMAIL")
    elif ! has_certbot_account; then
        log "ERROR: Certbot has no registered account yet. Set CERTBOT_EMAIL in $ENV_FILE."
        printf '%s\n' "$now" > "$retry_file"
        return 1
    fi

    log "Requesting Let's Encrypt certificate for $host..."
    if "$CERTBOT_BIN" "${args[@]}"; then
        rm -f "$retry_file"
        log "Certificate ready for $host."
        return 0
    else
        printf '%s\n' "$now" > "$retry_file"
        log "WARNING: Certbot failed for $host; will retry after ${RETRY_BACKOFF_SECONDS}s."
        return 1
    fi
}

render_vhost() {
    local host="$1"
    local cert="$2"
    local key="$3"
    local ssl_listen_v4="listen 443 ssl;"
    local ssl_listen_v6="listen [::]:443 ssl;"
    local http2_line=""

    if [ "$use_http2_directive" -eq 1 ]; then
        http2_line="    http2 on;"
    else
        ssl_listen_v4="listen 443 ssl http2;"
        ssl_listen_v6="listen [::]:443 ssl http2;"
    fi

    cat <<EOF
# Managed by zxcrunet-sync-domains. Do not edit manually.
server {
    listen 80;
$( [ "$use_ipv6" -eq 1 ] && printf '    listen [::]:80;\n' || true )    server_name ${host};
    server_tokens off;

    location ^~ /.well-known/acme-challenge/ {
        root ${ACME_WEBROOT};
        default_type "text/plain";
    }

    location / {
        return 301 https://\$host\$request_uri;
    }
}

server {
    ${ssl_listen_v4}
$( [ "$use_ipv6" -eq 1 ] && printf '    %s\n' "$ssl_listen_v6" || true )${http2_line:+${http2_line}
}    server_name ${host};
    server_tokens off;

    ssl_certificate ${cert};
    ssl_certificate_key ${key};
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;
    ssl_session_timeout 1d;
    ssl_session_cache shared:ZxcCustomSSL:10m;

    client_max_body_size 32m;
    proxy_read_timeout 60s;
    proxy_send_timeout 60s;
    proxy_buffer_size 16k;
    proxy_buffers 4 16k;

    location / {
        proxy_pass ${UPSTREAM_URL};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
EOF
}

if ! raw_domains="$(fetch_serving_domains)"; then
    log "ERROR: Failed to fetch serving domains from $COMPOSE_DIR; leaving Nginx untouched."
    exit 1
fi

declare -A desired=()
while IFS= read -r line; do
    host="$(printf '%s' "$line" | tr -d '\r' | xargs | tr '[:upper:]' '[:lower:]')"
    [ -z "$host" ] && continue
    if ! is_valid_host "$host"; then
        log "WARNING: Ignoring invalid hostname from backend: '$host'"
        continue
    fi
    desired["$host"]=1
done <<< "$raw_domains"

tmp_dir="$(mktemp -d)"
backup_dir="$tmp_dir/backup"
mkdir -p "$backup_dir"
cleanup() {
    rm -rf "$tmp_dir"
}
trap cleanup EXIT

cp -a "$NGINX_CUSTOM_DIR/." "$backup_dir/" 2>/dev/null || true

changed=0
declare -a newly_ready=()

for host in "${!desired[@]}"; do
    cert="$LETSENCRYPT_DIR/live/$host/fullchain.pem"
    key="$LETSENCRYPT_DIR/live/$host/privkey.pem"

    if [ ! -f "$cert" ] || [ ! -f "$key" ]; then
        if ! issue_certificate "$host"; then
            continue
        fi
    fi

    if [ ! -f "$cert" ] || [ ! -f "$key" ]; then
        log "WARNING: Certificate files still missing for $host; skipping vhost."
        continue
    fi

    target="$NGINX_CUSTOM_DIR/$host.conf"
    candidate="$tmp_dir/$host.conf"
    render_vhost "$host" "$cert" "$key" > "$candidate"

    if [ ! -f "$target" ]; then
        mv "$candidate" "$target"
        changed=1
        newly_ready+=("$host")
        log "Created Nginx vhost for $host."
    elif ! cmp -s "$candidate" "$target"; then
        mv "$candidate" "$target"
        changed=1
        log "Updated Nginx vhost for $host."
    fi
done

# Remove vhosts for domains that were deleted, revoked, or lost (keep LE certs on disk for rate-limit safety).
shopt -s nullglob
for conf in "$NGINX_CUSTOM_DIR"/*.conf; do
    base="$(basename "$conf" .conf)"
    if [ -z "${desired[$base]+x}" ]; then
        rm -f "$conf"
        changed=1
        log "Removed Nginx vhost for $base (no longer serving)."
    fi
done
shopt -u nullglob

if [ "$changed" -eq 1 ]; then
    if "$NGINX_BIN" -t; then
        systemctl reload nginx
        log "Reloaded Nginx."
    else
        log "ERROR: nginx -t failed! Rolling back $NGINX_CUSTOM_DIR."
        rm -f "$NGINX_CUSTOM_DIR"/*.conf
        cp -a "$backup_dir/." "$NGINX_CUSTOM_DIR/" 2>/dev/null || true
        exit 1
    fi
fi

# Notify backend to probe TLS right away so verified domains become active immediately.
for host in "${newly_ready[@]}"; do
    (cd "$COMPOSE_DIR" && docker compose exec -T api python -m zxcrunet.cli domains probe "$host" >/dev/null 2>&1) || true
done
