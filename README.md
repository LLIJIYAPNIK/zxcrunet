# zxcrunet

Платформа сайтов-визиток: бизнес и личные визитки из готовых блоков, на поддомене `имя.zxc.ru.net` или на своём домене.

Правила проекта, стек и этапы описаны в [CLAUDE.md](CLAUDE.md). Макеты лежат в [design/](design/).

## Что нужно установить

- Python 3.13 и [uv](https://docs.astral.sh/uv/)
- Node.js 22 и pnpm 10 (`npm i -g pnpm@10`)
- Docker с Compose

## Запуск для разработки

```bash
# 1. Postgres, Redis и Mailpit
docker compose -f infra/docker-compose.dev.yml up -d

# 2. Бэкенд: http://localhost:8000/api/docs
cd backend
cp .env.example .env
uv sync
uv run alembic upgrade head
uv run uvicorn --factory zxcrunet.main:create_app --reload
# в отдельных терминалах: фоновые задачи (письма, проверка доменов, статистика) и расписание
uv run taskiq worker zxcrunet.worker:broker
uv run taskiq scheduler zxcrunet.worker:scheduler
# владелец продукта (роль owner): создать или повысить существующего пользователя
uv run python -m zxcrunet.cli create-owner you@example.com

# 3. Фронтенд: http://localhost:3000
cd frontend
cp .env.example .env.local
pnpm install
pnpm dev
```

Mailpit (письма из локальной среды): http://localhost:8025.

### Готовые визитки для проверки

При запущенных бэкенде и фронтенде скрипт заполнит существующую учётку двумя опубликованными визитками из примеров `/ui/sample`. Бизнес-визитка откроется на `anna.localhost:3000`, личная с полками, серией Dark Souls и постами — на `sasha.localhost:3000`. При повторном запуске визитки пересоздаются, а тайтлы и посты не дублируются.

```bash
cd frontend
pnpm seed:demo --email you@example.com --password '…'
```

### Без Docker (Windows)

Postgres можно взять системный (поменяйте порт в `ZXC_DATABASE_URL`). Redis для Windows: сборка [redis-windows](https://github.com/redis-windows/redis-windows) версии 7.x. Сборка 5.x не подходит: в ней нет `GETDEL`. Положите её в `infra/.local/` (папка в `.gitignore`) и запустите `redis-server.exe --port 6379`. Mailpit необязателен: без него письма не уходят, а владелец из `create-owner` уже с подтверждённой почтой.

### Свои домены

Пользователь подключает домен в настройках визитки и добавляет у регистратора две записи: TXT `_zxc-verify.<домен>` с токеном и A `<домен>` на IP сервера (для `www` вместо A нужна CNAME на основной домен). Воркер проверяет записи сразу, потом с backoff в течение 48 часов, подтверждённые и активные домены — раз в сутки. Расписание ведёт `taskiq scheduler`: без него проверки идут только по кнопке «Проверить сейчас».

Настройки бэкенда:

- `ZXC_DOMAINS_SERVER_IPV4` и `ZXC_DOMAINS_SERVER_IPV6` — публичные IP сервера, куда должны указывать записи;
- `ZXC_DNS_NAMESERVERS` — DNS-серверы для проверки (по умолчанию 1.1.1.1 и 8.8.8.8);
- `ZXC_TLS_PROBE_VERIFY` — проверять сертификат при HTTPS-пробе (локально `false`).

Caddy выдаёт сертификаты своим доменам по запросу (on-demand TLS) и перед выпуском спрашивает `GET /internal/tls/ask?domain=`. Этот путь отвечает только на прямые запросы из приватной сети, публичный прокси его не пропускает. Конфиги лежат в `infra/caddy`: `Caddyfile` для продакшна (wildcard `*.zxc.ru.net` через Cloudflare DNS-01, нужен образ из `infra/caddy/Dockerfile`) и `Caddyfile.dev` для локальной проверки:

```bash
docker compose -f infra/docker-compose.dev.yml --profile caddy up -d caddy
```

### Админка владельца

`/admin` открывается только пользователю с ролью `owner` (остальным 404), API `/api/admin/*` проверяет роль на каждом запросе. Каждое действие владельца (блокировка, смена тарифа, снятие визитки, решение по жалобе, подтверждение или отзыв домена, резерв имён, правка тарифов) пишется в журнал `audit_log` в той же транзакции, что и само действие.

Жалобы и просмотры приходят с визиток на `POST /api/public/events/{reports,views}`. Это анонимные запросы с чужого Origin, поэтому общая проверка Origin их пропускает, а сами эндпоинты сверяют Origin с хостом визитки. Просмотры считаются в Redis без персональных данных: хэш IP и User-Agent с солью дня (соль живёт двое суток) попадает только в HyperLogLog. Раз в пять минут задача `flush_views` из `taskiq scheduler` переносит дневные числа в `page_views_daily`.

## Проверки

```bash
# бэкенд
cd backend
uv run ruff format --check . && uv run ruff check . && uv run mypy && uv run pytest
ZXC_RUN_INTEGRATION=1 uv run pytest   # с запущенными Postgres и Redis

# фронтенд
cd frontend
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test

pnpm e2e                               # лендинг; полный путь аккаунта — с E2E_FULL=1 и запущенным стеком

# типы API для фронтенда после изменения эндпоинтов
cd backend && uv run python -m zxcrunet.openapi > ../frontend/src/lib/api/openapi.json
cd frontend && pnpm api:types
```

## Продакшн (Docker + Nginx на порту 8089) и CD

Стек в корневом `docker-compose.yml` поднимает: `postgres`, `redis`, одноразовый `migrate` (`alembic upgrade head`), `api`, `worker`, `scheduler`, `web` (Next.js standalone) и `nginx`, который слушает порт `8089` (настраивается через `NGINX_PORT`) и разводит трафик внутри сети:
- `/api/*` → `api:8000`
- `/media/*` → общий volume `/data/uploads` напрямую
- `/internal/*` → `404`
- остальное `/` → `web:3000` (с сохранением `Host` и `X-Forwarded-Proto`)

### Первичный запуск на сервере одной командой

```bash
mkdir -p /opt/zxcrunet && cd /opt/zxcrunet
# Скопируйте docker-compose.yml и .env.example из репозитория (или клонируйте репозиторий)
cp .env.example .env
# Заполните POSTGRES_PASSWORD, SMTP и домены в .env

# Поднять всё одной командой (образы из GHCR или локальная сборка с --build)
docker compose up -d

# Создать владельца продукта
docker compose exec api python -m zxcrunet.cli create-owner you@example.com
```

Внешний reverse proxy на сервере (с TLS) должен проксировать трафик на `http://127.0.0.1:8089` с передачей `Host`, `X-Real-IP`, `X-Forwarded-For` и `X-Forwarded-Proto`.

Для автоматической маршрутизации привязанных пользовательских доменов и выпуска сертификатов через Certbot на хосте с Nginx см. [infra/host-nginx/README.md](infra/host-nginx/README.md).

### CD (GitHub Actions → GHCR → VPS)

Workflow `.github/workflows/cd.yml` запускается автоматически после успешного `CI` на ветке `main` (а также вручную через `workflow_dispatch`): собирает образы `zxcrunet-api`, `zxcrunet-web`, `zxcrunet-nginx`, пушит их в GHCR и выкатывает на сервер с миграциями и проверкой `/api/health/ready`.

Необходимые секреты в GitHub (`Settings → Secrets and variables → Actions`):
- `SSH_HOST` — IP или домен сервера
- `SSH_USER` — пользователь для SSH (с правами на `docker`)
- `SSH_KEY` — приватный SSH-ключ
- `SSH_PORT` *(опционально, по умолчанию `22`)*
- `DEPLOY_PATH` *(опционально, по умолчанию `/opt/zxcrunet`)*
