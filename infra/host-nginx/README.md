# Автоматические кастомные домены (хостовый Nginx + Certbot)

Этот каталог содержит переносимую настройку для **любого Linux VPS** с системным Nginx, Certbot и systemd, где `zxcrunet` развёрнут через Docker Compose (локальный прокси на `127.0.0.1:8089`).

Никакой привязки к конкретному серверу, IP или соседним сайтам нет — все пути задаются через `/etc/default/zxcrunet-domains`.

## Что делает установка

1. **Изолирует `default_server` в хостовом Nginx** (`/etc/nginx/conf.d/00-zxcrunet-custom-domains.conf`):
   - На порту `80` `default_server` отдаёт `/.well-known/acme-challenge/` из `/var/www/certbot` (для HTTP-01 проверки Certbot), а на всё остальное отвечает `404` — неизвестные и новые домены больше не попадают в первый попавшийся соседний vhost.
   - На порту `443` `default_server` включает `ssl_reject_handshake on;` — по HTTPS без собственного сертификата Nginx закрывает рукопожатие вместо показа чужого сертификата и редиректа на чужой сайт.
   - Подключает каталог `/etc/nginx/zxcrunet-custom/*.conf`.
2. **Запускает периодическую синхронизацию (`zxcrunet-domains.timer`, раз в минуту)**:
   - Получает список подтверждённых (`verified` / `active`) кастомных доменов через `docker compose exec -T api python -m zxcrunet.cli domains serving` (без открытия лишних портов).
   - Для нового домена запрашивает сертификат через `certbot certonly --webroot -w /var/www/certbot -d <host>` с `--deploy-hook "systemctl reload nginx"` (продлением дальше занимается системный `certbot.timer`).
   - При ошибке выпуска ставит backoff на 5 минут, чтобы не упереться в rate-limit Let's Encrypt.
   - Генерирует `/etc/nginx/zxcrunet-custom/<host>.conf`, проверяет `nginx -t` (с откатом при ошибке) и делает `systemctl reload nginx`.
   - Сразу запускает `python -m zxcrunet.cli domains probe <host>`, чтобы домен перешёл из `verified` в `active` без ожидания следующего цикла воркера.
   - При удалении, отзыве или потере (`lost`) домена удаляет `.conf` из Nginx, но оставляет сертификат на диске (чтобы при повторной привязке не тратить лимит Let's Encrypt).

## Установка на VPS

Скопируйте каталог `infra/host-nginx` на сервер (или клонируйте репозиторий) и выполните:

```bash
cd infra/host-nginx
chmod +x install.sh zxcrunet-sync-domains.sh

sudo COMPOSE_DIR=/opt/zxcrunet \
     UPSTREAM_URL=http://127.0.0.1:8089 \
     CERTBOT_EMAIL=admin@example.com \
     ./install.sh
```

> Если у Certbot на сервере уже зарегистрирован аккаунт Let's Encrypt, `CERTBOT_EMAIL` можно не передавать.

### Полезные команды

```bash
# Проверить таймер и последний запуск
systemctl status zxcrunet-domains.timer
journalctl -u zxcrunet-domains.service -n 50 --no-pager

# Принудительно синхронизировать прямо сейчас
sudo /usr/local/sbin/zxcrunet-sync-domains.sh

# Поменять параметры (путь к docker-compose.yml, upstream, email и т.д.)
sudo nano /etc/default/zxcrunet-domains
```
