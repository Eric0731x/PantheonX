# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Start the database (required before backend)
```bash
docker-compose up -d
# Wait ~30s for MySQL to be ready; confirm with:
docker-compose logs -f mysql
```

### Backend development
```bash
cd backend
cp .env.example .env   # Fill in JWT_SECRET and ENCRYPTION_KEY (see below)
npm install
npm run dev            # ts-node-dev with hot reload, http://localhost:3000
```

### Build & lint
```bash
cd backend
npm run build          # tsc → dist/
npm run lint           # eslint src/**/*.ts
npm run lint:fix       # auto-fix
```

### Generate secrets
```bash
# ENCRYPTION_KEY (64-char hex = 32 bytes for AES-256):
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# JWT_SECRET: any 32+ character random string
```

### Health check
```bash
curl http://localhost:3000/health   # {"status":"ok","ts":...}
```

### Frontend development
```bash
cd frontend
cp .env.example .env.local   # Set VITE_API_BASE_URL if backend is not on localhost:3000
npm install
npm run dev     # Vite dev server, http://localhost:5173 (proxies /api → localhost:3000)
npm run build   # tsc + Vite production build → dist/
```

## Architecture

```
PantheonX/
├── backend/src/          # Express + TypeScript + Sequelize API
├── database/             # schema.sql (7 tables) + seed.sql (L1–L5 rules + admin)
├── docker-compose.yml    # MySQL 8.0; auto-runs schema + seed on first start
└── frontend/             # Vite 6 + React 18 + TypeScript 5 SPA
    ├── index.html        # Vite entry point
    ├── styles.css        # Dark Playground design tokens (imported by globals.css)
    └── src/
        ├── api/          # Axios instances + per-resource API functions
        ├── components/   # global/ (Navbar, AppLayout, EmptyState) · member/ · operator/
        ├── i18n/         # zh-CN.json + en-US.json + i18next init
        ├── pages/        # public/ · member/ · operator/ · admin/
        ├── routes/       # createBrowserRouter config + RouteGuard (RBAC)
        ├── stores/       # Zustand: authStore · themeStore · langStore
        ├── styles/       # globals.css — imports styles.css + utility classes
        ├── types/        # TypeScript types aligned with backend models
        └── utils/        # format.ts (Intl) · toast.ts (Ant Design message)
```

### Backend request flow

```
Request → helmet/cors/morgan → apiRateLimiter → routes/index.ts
         → authMiddleware (JWT verify → req.user) → roleGuard (RBAC)
         → validate (Joi) → controller → service → Sequelize model
         → errorHandler (catches BizError + unknown)
```

### RBAC role ranks
`member(1) < mentor(2) < operator(3) < admin(4)` — `roleGuard(['operator'])` passes operator and admin.

### Dual-track reward system
**growth_value** and **points** are fully independent:
- `growth_value` is cumulative (never decreases) and drives level upgrades (L1→L5 via `level_rule.level_threshold`)
- `points` is a spendable balance (decremented on exchange orders)
- Both are written to `score_detail` on every change

### Settlement flow (core transaction)
`settleRewards()` in `settlement.service.ts` is the central write path:
1. `SELECT … FOR UPDATE` lock on `member` row
2. Update `growth_value` + `points`, write two `score_detail` rows
3. Call `checkLevelUpgrade()` — finds highest qualifying `level_rule`, upgrades member, then calls `grantLevelBenefits()` for every skipped level in order

### Benefit exchange (anti-oversell)
`exchangeBenefit()` in `order.service.ts`:
1. `SELECT … FOR UPDATE` on both `benefit` and `member` rows in the same transaction
2. Validates stock > 0, `points >= cost`, per-limit quota
3. Creates `exchange_order`; virtual benefits get an AES-256-GCM encrypted `redeem_code`; physical benefits require and encrypt `shipping_phone` + `shipping_address`

### PII encryption
`backend/src/utils/crypto.ts` — AES-256-GCM, key from `ENCRYPTION_KEY` env var.  
Output format: `<iv_hex>:<ciphertext_hex>:<tag_hex>`  
Fields encrypted at rest: `member.phone`, `exchange_order.shipping_phone`, `exchange_order.shipping_address`, `exchange_order.redeem_code`

### Event tracking (埋点)
`track()` in `backend/src/utils/tracker.ts` writes JSON Lines to `logs/tracker.log` via a dedicated Winston logger (`trackerLogger`). Every key business operation calls `track()`. The event union type lists all ~20 tracked event names. This log is designed to be piped to ELK/ClickHouse.

### Unified API response shape
- Success: `{ code: 0, message: "ok", data: ... }` via `ok(res, data)`
- Paginated: `{ code: 0, data: { list, total, page, pageSize, totalPages } }` via `paginate()`
- Errors: `BizError` (code, message, httpStatus) caught by `errorHandler`

### Frontend–backend coupling
`src/api/client.ts` — Axios instance with two interceptors:
- Request: attaches `Authorization: Bearer <token>` from `localStorage('px_token')`
- Response: on 401, removes token and dispatches `px:session-expired` custom event → global Modal in AppLayout

`src/stores/authStore.ts` — Zustand (persisted): `login()` / `register()` / `logout()` / `refreshUser()`. Token also kept in `localStorage('px_token')` for the Axios interceptor.

Route → API mapping:
- Landing page loads stats from `GET /config/stats` and levels from `GET /config/levels`; all sections have static fallback so the page renders offline
- Member pages load their data via `src/api/*.ts` wrappers (activities, benefits, orders, records, config)
- `VITE_API_BASE_URL` env var overrides the default `http://localhost:3000/api/v1`

### Frontend pages (27 total)
- **Public**: `/` Landing · `/login` · `/register` · `/403` · `/404`
- **Member** (role ≥ member): `/home` · `/activities` · `/activities/:id` · `/records` · `/score-details` · `/benefits` · `/benefits/:id` · `/benefits/:id/redeem` · `/orders` · `/profile` · `/activities/new`
- **Operator** (role ≥ operator): `/operator` · `/operator/activities` · `/operator/records` · `/operator/benefits` · `/operator/orders` · `/operator/members`
- **Admin** (role = admin): `/admin/levels` · `/admin/members`

## Database

Seven InnoDB tables: `member`, `activity`, `activity_record`, `benefit`, `exchange_order`, `level_rule`, `score_detail`.  
Docker Compose mounts `database/schema.sql` and `database/seed.sql` as init scripts — runs only on first container creation (volume `mysql_data`).

Default admin: `admin@ai-community.com` / `Admin@123456` (role: `admin`) — **change on first deploy**.

## Key env vars

### Backend (`backend/.env`)
| Var | Notes |
|---|---|
| `ENCRYPTION_KEY` | 64-char hex (32 bytes). If missing, `encrypt()`/`decrypt()` throw at runtime |
| `JWT_SECRET` | Signs/verifies all Bearer tokens |
| `JWT_EXPIRES_IN` | Default `7d` |
| `CORS_ORIGIN` | Default `*`; restrict in production |
| `LOG_DIR` | Default `./logs`; contains `combined.log`, `error.log`, `tracker.log` |

### Frontend (`frontend/.env.local`)
| Var | Notes |
|---|---|
| `VITE_API_BASE_URL` | Default `http://localhost:3000/api/v1`; Vite dev server also proxies `/api` to port 3000 |
| `VITE_DEFAULT_LANG` | `zh-CN` (default) or `en-US` |
| `VITE_DEFAULT_THEME` | `light` or `dark` |
