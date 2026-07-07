# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Working style

- Act like a senior software engineer: make sound judgment calls, favor simple/robust solutions over clever ones, and flag risks or trade-offs instead of silently picking one.
- Keep responses concise — lead with the answer/result, skip preamble and restating the request.

## Stack

A merchant marketplace: Node.js/TypeScript Lambda backend + DynamoDB, a React + Vite + Tailwind UI, and an Express gateway that fronts them. pnpm workspace with two packages: `packages/api` and `packages/ui`.

Locally, the Lambda handlers run in real Lambda runtime containers (via RIE/`aws-lambda-ric`) against DynamoDB Local — there is no "just run the function in Node" mode. The `gateway/` Express app translates HTTP requests into `APIGatewayProxyEvent` payloads and POSTs them to the RIE invocation endpoint of the right container.

## Commands

```bash
pnpm install          # install deps (workspace root)
cp .env.example .env  # env config: JWT_SECRET, TABLE_NAME, DYNAMODB_ENDPOINT, ports
pnpm build            # esbuild-bundles all Lambda handlers into dist/handler.js (packages/api)
pnpm docker:start     # start DynamoDB Local (:8001) + 9 Lambda RIE containers (:9001-9009)
pnpm seed             # seed 10 merchants, 20 products/merchant, 5 orders/merchant
pnpm start            # gateway (:3000) + UI dev server (:5173), concurrently
```

After changing any backend code (`packages/api/src`), you must `pnpm build` and `pnpm docker:build` (rebuilds Lambda images) before the containers pick up the change — a plain `pnpm build` alone does not update running containers.

```bash
pnpm test                       # run unit tests across all packages (jest, packages/api only has real tests)
pnpm --filter api test -- -t "name"   # run a single jest test by name
pnpm --filter api typecheck      # tsc --noEmit for the api package
pnpm ui:test                     # Playwright E2E suite (auto-starts gateway + UI)
pnpm ui:dev                      # UI dev server only (expects gateway already running on :3000)
pnpm ui:build                    # tsc -b && vite build for the UI
pnpm docker:stop                 # stop all containers
pnpm generate-token              # mint JWTs for all seeded merchants + an admin token
pnpm generate-token --admin
pnpm generate-token --merchantId acme --name "Acme Corp"
```

Single Playwright test: `pnpm --filter ui exec playwright test e2e/<file>.spec.ts`.

## Architecture

### Request path

`UI (:5173, Vite dev proxy /api → :3000)` → `gateway/server.ts` (Express) → RIE container (`http://localhost:<port>/2015-03-31/functions/function/invocations`) → Lambda handler.

The gateway is a static route table (`LAMBDA_PORTS` in [gateway/server.ts](gateway/server.ts)) mapping `METHOD path` to a container port (9001-9009). Each container in [docker-compose.yml](docker-compose.yml) runs the *same* image ([Dockerfile.lambda](Dockerfile.lambda), built once from `dist/handler.js`) with a different Lambda `command:` (e.g. `handler.listProducts`) selecting the export from [packages/api/src/handlers/index.ts](packages/api/src/handlers/index.ts). Adding a new endpoint means: write the handler, export it from `handlers/index.ts`, add a docker-compose service + port, and add a gateway route.

### API layer structure (packages/api/src)

Strict three-layer separation, always in this order:

- `handlers/{merchant,admin,reports}/*.ts` — one file per Lambda entry point. Parses/validates the `APIGatewayProxyEvent`, calls `verifyJwt`/`isAdmin` from `middleware/auth.ts`, delegates to a service, maps the service result to an HTTP response via `util/response.ts` helpers (`ok`, `created`, `badRequest`, `unauthorized`, `forbidden`, `notFound`, `internalError`). Handlers never touch DynamoDB directly.
- `services/*Service.ts` — business logic (stock checks, tax calculation, merchant suspension rules, report aggregation). Returns discriminated-union results like `{ success: true; order } | { success: false; statusCode; message }` rather than throwing for expected failure cases.
- `repositories/*Repository.ts` — the only files that touch DynamoDB (`docClient`/`TABLE_NAME` from `dynamoClient.ts`). Each exports plain functions (`getMerchant`, `putProduct`, `listAllOrders`, ...) and a private `fromDynamo` mapper.

### DynamoDB single-table design

One table (`TABLE_NAME`, default `ecomm`), partition key `PK`, sort key `SK`, plus a `byType` GSI (hash key `type`) used for cross-merchant scans (admin "list all merchants", reports).

Item key patterns:
- Merchant: `PK=MERCHANT#<id>`, `SK=METADATA`, `type=merchant`
- Product: `PK=MERCHANT#<id>`, `SK=PRODUCT#<productId>`, `type=product`
- Order: `PK=MERCHANT#<id>`, `SK=ORDER#<orderId>`, `type=order`

Per-merchant queries use `PK = MERCHANT#<id> AND begins_with(SK, "PRODUCT#"/"ORDER#")`. Cross-merchant queries (admin/reports) go through the `byType` GSI instead of a table scan. `scripts/seed.ts` creates the table (idempotent) and seeds it if a `PK=SEED, SK=COMPLETE` marker item is absent.

### Auth

JWTs (`jsonwebtoken`, `JWT_SECRET` env) carry `{ merchantId, name, role? }`. `merchantId: '*'` + `role: 'admin'` denotes the admin identity (see `isAdmin()` in [packages/api/src/middleware/auth.ts](packages/api/src/middleware/auth.ts)). There's no login endpoint — tokens are pre-minted via `pnpm generate-token` and pasted into the UI's login page, which decodes the JWT payload client-side (`packages/ui/src/auth/useAuth.ts`, no signature verification client-side — the API verifies on every request) to route to `/merchant` or `/admin` and store it in `localStorage`.

### UI structure (packages/ui/src)

React Router (`App.tsx`) guards `/merchant` and `/admin/*` via a `RequireAuth` wrapper that reads `useAuth()`. `api/client.ts` is a thin fetch wrapper (`apiGet`/`apiPost`) that always sends `Authorization: Bearer <token>` from `localStorage` and prefixes calls with `/api` (rewritten to the gateway origin by the Vite dev proxy in dev; must be reverse-proxied the same way in any other deployment). Pages: `LoginPage`, `MerchantPage` (merchant's own products/orders), `MerchantStorePage` (admin viewing a specific merchant), `AdminPage` (merchant list + reports).

### Testing

`packages/api` uses `ts-jest`; tests live next to source as `*.test.ts` (e.g. `middleware/auth.test.ts`, `util/response.test.ts`). `packages/ui` uses Playwright E2E only (`packages/ui/e2e`), no component/unit tests. There is no test runner config at the repo root — `pnpm test` fans out via `pnpm -r test` to whichever packages define a `test` script (currently just `api`).
