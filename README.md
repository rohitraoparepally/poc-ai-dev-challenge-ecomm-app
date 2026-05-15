# ecomm-app

A merchant marketplace built with Node.js, TypeScript, AWS Lambda, DynamoDB, and a React + Vite + Tailwind UI.

## Run mode policy

**Always run with `DOCKER_MODE=true` (the default in `.env.example`).** Docker mode invokes the real Lambda runtime via RIE containers against DynamoDB Local and is the only mode that faithfully mirrors production behavior. Only fall back to `DOCKER_MODE=false` when Docker cannot be installed or started on the current machine (e.g. CI without Docker-in-Docker, a locked-down environment, or a confirmed Docker Desktop failure that cannot be resolved).

| Situation | Use |
|---|---|
| Docker is installed and running | `DOCKER_MODE=true` (default) |
| Docker is unavailable or broken after troubleshooting | `DOCKER_MODE=false` (fallback) |

> **Note for AI agents:** **Never switch to `DOCKER_MODE=false` without explicit confirmation from a human.** Do not flip this flag for convenience (e.g. to avoid `pnpm docker:build` time, container startup, or port conflicts). If Docker appears broken, diagnose and report the issue to the user, then wait for the user to explicitly approve falling back to `DOCKER_MODE=false`. Do not edit `.env` or set the variable in-process on your own.

## Prerequisites

- **Node.js 22+**

  macOS: `brew install node`

  Windows: `winget install OpenJS.NodeJS`

- **pnpm 9+**

  macOS / Windows: `npm install -g pnpm`

- **Docker**

  macOS: `brew install --cask docker`

  Windows: `winget install Docker.DockerDesktop`

## Quick Start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Copy environment config

```bash
cp .env.example .env
```

### 3. Build the Lambda bundle

```bash
pnpm build
```

### 4. Start Docker services

```bash
pnpm docker:start
```

This starts DynamoDB Local on `http://localhost:8001` and 9 Lambda containers on ports `9001–9009`.

### 5. Seed the database

```bash
pnpm seed
```

Seeds 10 merchants, 20 products each, 5 orders each (260 items).

### 6. Start the app

To start the full app (backend + UI):

```bash
pnpm start
```

Or start the backend only:

```bash
pnpm dev
```

The API is available at `http://localhost:3000`. The UI is available at `http://localhost:5173`.

---

## Tokens

Generate tokens for all seeded merchants:

```bash
pnpm generate-token
```

Mint a token for a specific merchant:

```bash
pnpm generate-token --merchantId acme --name "Acme Corp"
```

Mint an admin token:

```bash
pnpm generate-token --admin
```

---

## API Reference

All routes require `Authorization: Bearer <token>`.

### Merchant Routes

```text
GET  /merchant/:id/products
GET  /merchant/:id/products/search?q=<query>
GET  /merchant/:id/orders
POST /merchant/:id/order
```

**Place order body:**

```json
{
  "customer": {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "address": {
      "street": "123 Main St",
      "city": "Springfield",
      "state": "IL",
      "zip": "62701",
      "country": "US"
    }
  },
  "lineItems": [
    { "productId": "<uuid>", "quantity": 2 }
  ]
}
```

### Admin Routes

```text
GET  /admin/merchants
GET  /admin/merchants/:id
POST /admin/merchants/:id/suspend
```

Admin routes require an admin token.

### Reports Routes

```text
GET /reports/orders/summary
GET /reports/products/top?limit=5
```

Reports routes require an admin token.

---

## Example Requests

```bash
# Set your tokens (run: pnpm generate-token)
TOKEN="<paste merchant token here>"
ADMIN_TOKEN="<paste admin token here>"

# List products
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/merchant/acme/products

# Search products
curl -H "Authorization: Bearer $TOKEN" "http://localhost:3000/merchant/acme/products/search?q=Widget"

# List orders
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/merchant/acme/orders

# Place an order (use a productId from the list above)
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "customer": {
      "name": "Jane Doe",
      "email": "jane@example.com",
      "address": { "street": "1 Main St", "city": "NYC", "state": "NY", "zip": "10001", "country": "US" }
    },
    "lineItems": [{ "productId": "<product-id>", "quantity": 2 }]
  }' \
  http://localhost:3000/merchant/acme/order

# List all merchants (admin)
curl -H "Authorization: Bearer $ADMIN_TOKEN" http://localhost:3000/admin/merchants

# Order summary (admin)
curl -H "Authorization: Bearer $ADMIN_TOKEN" http://localhost:3000/reports/orders/summary

# Top products (admin)
curl -H "Authorization: Bearer $ADMIN_TOKEN" http://localhost:3000/reports/products/top
```

---

## UI

```bash
pnpm start         # start backend + UI together (gateway :3000, Vite :5173)
pnpm ui:dev        # start UI only
pnpm ui:build      # build UI for production
pnpm ui:test       # run Playwright E2E tests (starts backend + UI automatically)
```

Open `http://localhost:5173` and select any merchant or the admin identity from the dropdown.

**Before running `pnpm ui:test`** install the Playwright browser (one-time):

```bash
pnpm --filter ui exec playwright install chromium
```

## Development

```bash
pnpm test          # run unit tests
pnpm build         # rebuild Lambda bundle
pnpm docker:build  # rebuild all Lambda Docker images after code changes
pnpm docker:stop   # stop all containers
```

## No-Docker mode (fallback only)

Use this **only** when Docker cannot run on your machine.

```bash
cp .env.example .env
# edit .env: DOCKER_MODE=false
pnpm install
pnpm seed          # writes data/ecomm.json
pnpm start         # gateway (in-process) + UI
```

Reset the dataset with `rm data/ecomm.json && pnpm seed`. Docker mode (the default) remains the canonical way to run the stack — no-docker mode trades fidelity for portability.

## Project Structure

```text
ecomm-app/
├── packages/
│   ├── api/          # Lambda backend (handlers, services, repositories)
│   └── ui/           # React + Vite + Tailwind frontend
├── gateway/          # Express HTTP → Lambda event shim (routes to ports 9001-9009)
├── scripts/          # Seed data and token generation
├── Dockerfile.lambda # Shared Lambda image (one per container, different CMD)
└── docker-compose.yml
```
