# AppCommerce Automation — Backend Development Plan

> **Version:** 1.0  
> **Stack:** Node.js · Express 5 · TypeScript · PostgreSQL + pgvector · Redis · BullMQ · Better Auth  
> **Architecture:** Modular Monolith · Event-Driven · Queue-Based Workers  
> **Target:** Bangladesh F-Commerce (Facebook Comment/Messenger automation, AI orders, courier)

---

## Table of Contents

1. [Goals & Success Criteria](#1-goals--success-criteria)
2. [Repository Layout](#2-repository-layout)
3. [Technology Decisions](#3-technology-decisions)
4. [Development Phases](#4-development-phases)
5. [Module Specifications](#5-module-specifications)
6. [API Design Conventions](#6-api-design-conventions)
7. [Database & Migrations](#7-database--migrations)
8. [Authentication & RBAC](#8-authentication--rbac)
9. [Event & Queue Architecture](#9-event--queue-architecture)
10. [Facebook Integration](#10-facebook-integration)
11. [RAG / AI Pipeline](#11-rag--ai-pipeline)
12. [Real-Time (Socket.io)](#12-real-time-socketio)
13. [Security Checklist](#13-security-checklist)
14. [Testing Strategy](#14-testing-strategy)
15. [DevOps & Environments](#15-devops--environments)
16. [Phase Deliverables Checklist](#16-phase-deliverables-checklist)

---

## 1. Goals & Success Criteria

### MVP Goals

A Facebook seller must be able to:

1. Register and log in
2. Connect a Facebook page (required gate for all business features)
3. Add products with stock and images
4. Activate an AI agent (comment only / messenger only / both)
5. Receive automatic comment and Messenger replies powered by RAG
6. Have orders extracted from conversations automatically
7. Manage orders through a full status lifecycle
8. Book courier consignments (Steadfast, Pathao, RedX)

### Non-Goals (MVP)

- Meta Ads / campaigns / audiences (`ads/`, `campaigns/` reserved empty)
- Payment gateway integration (subscription enforcement via dates only in Phase 1)
- Fine-tuning LLMs
- Multi-region deployment

### Architectural Rules (Non-Negotiable)

| Rule | Rationale |
|------|-----------|
| Webhook controllers return `< 500ms` | Facebook webhook timeout |
| Controllers **never** call AI, courier, or embedding services | Scalability & testability |
| All heavy work goes through **events → queues → workers** | Async processing |
| Organization-scoped data isolation on every query | Multi-tenant safety |
| Idempotent webhook/event processing | Facebook retries deliveries |

---

## 2. Repository Layout

```
fcommerce-auto/
├── backend_development_plan.md   # This file
├── prd.md
├── ERD.md
├── RBAC.md
├── queue.md
├── facebookwebhook.md
├── RAGpiple.md
└── server/                       # Backend application
    ├── package.json
    ├── tsconfig.json
    ├── drizzle.config.ts
    ├── .env.example
    └── src/
        ├── server.ts             # Entry point
        ├── app.ts                # Express app factory
        ├── config/               # Validated env & clients
        ├── common/               # Shared middleware, errors, RBAC, types
        ├── infrastructure/       # DB, Redis, queue, socket, logger
        ├── modules/              # Domain modules (modular monolith)
        ├── events/               # Event definitions & publishers
        ├── jobs/                 # BullMQ workers
        └── routes/               # Route aggregator
```

### Module Internal Structure (per module)

```
modules/<name>/
├── <name>.routes.ts      # Express router
├── <name>.controller.ts  # HTTP handlers (thin)
├── <name>.service.ts     # Business logic (sync, no AI/courier direct)
├── <name>.repository.ts  # DB access
├── <name>.schema.ts      # Zod validation (request DTOs)
├── <name>.events.ts      # Module-specific event publishers
└── index.ts              # Public exports
```

---

## 3. Technology Decisions

| Concern | Choice | Alternatives Considered |
|---------|--------|-------------------------|
| HTTP framework | Express 5 | Fastify — team familiarity, large ecosystem |
| ORM | Drizzle ORM | Prisma — Drizzle has lighter runtime, SQL-like, pgvector-friendly |
| Validation | Zod | class-validator — Zod pairs well with env + API |
| Auth | Better Auth | Passport — built-in org plugin path, session + JWT |
| Queue | BullMQ + Redis | RabbitMQ — simpler ops for MVP, Node-native |
| Vector store | PostgreSQL + pgvector | Pinecone — single DB, lower cost |
| AI | OpenAI API | — RAG only, no fine-tuning |
| Media | Cloudinary | S3 — easier image transforms for product catalog |
| Logging | Pino | Winston — performance |
| Real-time | Socket.io | — dashboard live updates |

---

## 4. Development Phases

### Phase 0 — Foundation (Week 1) ✅ *Current setup*

**Objective:** Runnable server skeleton with config, health checks, DB/Redis connections.

| Task | Priority |
|------|----------|
| Initialize `server/` with TypeScript, Express 5 | P0 |
| Env validation (`zod`) | P0 |
| Drizzle schema from `ERD.md` | P0 |
| PostgreSQL + pgvector extension migration | P0 |
| Redis client + BullMQ queue registry | P0 |
| Global error handler, request ID, CORS, helmet | P0 |
| RBAC enum files (`roles.ts`, `permissions.ts`, `access-map.ts`) | P0 |
| Health endpoint `GET /api/v1/health` | P0 |
| Docker Compose (postgres, redis) for local dev | P1 |

**Exit criteria:** `npm run dev` starts server; health returns OK; DB connects.

---

### Phase 1 — Auth & Organizations (Week 2)

**Objective:** Users can register, login, belong to an organization.

| Task | Priority |
|------|----------|
| Better Auth integration (email/password) | P0 |
| JWT access + refresh token flow | P0 |
| `organizations` CRUD (create on signup) | P0 |
| `users` module with `UserRole` enum | P0 |
| Auth middleware + `req.user` / `req.organization` | P0 |
| `plans` seed data (Trial, Monthly, Yearly) | P0 |
| `subscriptions` — assign trial on signup | P0 |
| Permission guard middleware | P0 |

**APIs:**

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout
GET    /api/v1/auth/me
GET    /api/v1/organizations/:id
PATCH  /api/v1/organizations/:id
```

**Exit criteria:** Protected routes reject unauthenticated requests; OWNER can update org.

---

### Phase 2 — Facebook Page Connection (Week 3)

**Objective:** OAuth connect page, store token, subscribe webhook.

| Task | Priority |
|------|----------|
| Facebook OAuth flow (page access token) | P0 |
| `facebook_pages` CRUD | P0 |
| Encrypt `access_token` at rest (AES-256-GCM) | P0 |
| Webhook verification `GET /api/v1/webhooks/facebook` | P0 |
| Webhook receiver `POST /api/v1/webhooks/facebook` | P0 |
| Signature validation (`X-Hub-Signature-256`) | P0 |
| Publish `PAGE_CONNECTED` event | P0 |
| Feature gate: block modules until page connected | P0 |
| Token refresh strategy (long-lived page tokens) | P1 |

**APIs:**

```
GET    /api/v1/facebook/oauth/url
GET    /api/v1/facebook/oauth/callback
GET    /api/v1/facebook/pages
DELETE /api/v1/facebook/pages/:id
GET    /api/v1/webhooks/facebook          # verification
POST   /api/v1/webhooks/facebook          # events
```

**Exit criteria:** Page connects via OAuth; webhook verifies; `PAGE_CONNECTED` enqueued.

---

### Phase 3 — Page Analysis & Knowledge Base (Week 4)

**Objective:** Analyze connected page, build initial knowledge base.

| Task | Priority |
|------|----------|
| `page_analysis_logs` tracking | P0 |
| Facebook Graph API: fetch page profile, posts, about | P0 |
| `PAGE_ANALYSIS_STARTED` / `COMPLETED` events | P0 |
| Knowledge extraction service | P0 |
| Chunking per `RAGpiple.md` strategy | P0 |
| `embedding.queue` worker | P0 |
| pgvector column + similarity search function | P0 |
| `knowledge_base_documents` CRUD | P0 |
| Manual FAQ / training endpoints | P1 |

**APIs:**

```
GET    /api/v1/facebook/pages/:id/analysis
POST   /api/v1/knowledge-base/faqs
GET    /api/v1/knowledge-base/documents
DELETE /api/v1/knowledge-base/documents/:id
```

**Exit criteria:** After page connect, analysis completes; embeddings stored; status `COMPLETED`.

---

### Phase 4 — Products & Inventory (Week 5)

**Objective:** Product catalog with variants, images, stock.

| Task | Priority |
|------|----------|
| `products`, `product_variants`, `product_images` CRUD | P0 |
| Cloudinary upload integration | P0 |
| Stock tracking + `OUT_OF_STOCK` auto status | P0 |
| `PRODUCT_CREATED` → embedding worker | P0 |
| Low stock alert event → notification queue | P1 |
| Auto stock reduction on `ORDER_CONFIRMED` | P1 |

**APIs:**

```
GET    /api/v1/products
POST   /api/v1/products
GET    /api/v1/products/:id
PATCH  /api/v1/products/:id
DELETE /api/v1/products/:id
POST   /api/v1/products/:id/images
PATCH  /api/v1/products/:id/stock
```

**Exit criteria:** Product create triggers embedding; stock updates reflect in DB.

---

### Phase 5 — AI Agent Configuration (Week 6)

**Objective:** Configure and activate the AI agent.

| Task | Priority |
|------|----------|
| `ai_agent_configs` CRUD | P0 |
| `keyword_triggers` CRUD | P0 |
| Agent status lifecycle: DRAFT → TRAINING → READY | P0 |
| `AgentResponseMode` enforcement | P0 |
| `AGENT_READY` event on training complete | P0 |
| Business rules config (delivery charge, policies) | P1 |

**APIs:**

```
GET    /api/v1/ai-agent/config
PATCH  /api/v1/ai-agent/config
POST   /api/v1/ai-agent/activate
GET    /api/v1/ai-agent/keyword-triggers
POST   /api/v1/ai-agent/keyword-triggers
```

**Exit criteria:** Agent reaches `READY` after knowledge base is populated.

---

### Phase 6 — Comment & Messenger Automation (Week 7–8)

**Objective:** Automated replies via webhook → queue → AI.

| Task | Priority |
|------|----------|
| `COMMENT_RECEIVED` worker | P0 |
| `MESSAGE_RECEIVED` worker | P0 |
| `customers`, `conversations`, `messages` persistence | P0 |
| Keyword trigger → Messenger DM flow | P0 |
| RAG retrieval pipeline (top-k=5) | P0 |
| OpenAI response generation | P0 |
| Reply to comment via Graph API | P0 |
| Reply to Messenger via Send API | P0 |
| `MESSAGE_REPLIED` / `COMMENT_REPLIED` events | P0 |
| Human handoff (`HUMAN_HANDOFF_REQUIRED`) | P1 |
| AI confidence threshold config | P1 |
| Webhook idempotency (`facebook_event_id` dedup) | P0 |

**Exit criteria:** Live comment gets AI reply; Messenger conversation stored and replied.

---

### Phase 7 — Order Management (Week 9)

**Objective:** Extract and manage orders from conversations.

| Task | Priority |
|------|----------|
| Order intent detection in AI worker | P0 |
| Structured order extraction (name, phone, address, items) | P0 |
| `orders`, `order_items` CRUD | P0 |
| Order status state machine | P0 |
| `ORDER_CREATED` → notification to owner | P0 |
| Order confirmation flow | P1 |
| Socket.io: `order:created`, `order:updated` | P1 |

**APIs:**

```
GET    /api/v1/orders
GET    /api/v1/orders/:id
PATCH  /api/v1/orders/:id/status
POST   /api/v1/orders/:id/confirm
POST   /api/v1/orders/:id/cancel
```

**Exit criteria:** Messenger order intent creates order record; owner notified.

---

### Phase 8 — Courier Integration (Week 10)

**Objective:** Book shipments with Bangladesh couriers.

| Task | Priority |
|------|----------|
| `courier_integrations` connect (API keys encrypted) | P0 |
| Steadfast API adapter | P0 |
| Pathao Courier API adapter | P1 |
| RedX API adapter | P1 |
| `ORDER_CONFIRMED` → `courier.queue` | P0 |
| Tracking number storage | P0 |
| `COURIER_ASSIGNED` status update | P0 |
| Webhook/polling for delivery status | P2 |

**APIs:**

```
POST   /api/v1/courier/integrations
GET    /api/v1/courier/integrations
POST   /api/v1/orders/:id/ship
GET    /api/v1/orders/:id/tracking
```

**Exit criteria:** Confirmed order books courier; tracking number saved on order.

---

### Phase 9 — Admin, Analytics & Subscriptions (Week 11)

**Objective:** Platform admin tools and usage enforcement.

| Task | Priority |
|------|----------|
| System admin routes (`/api/v1/admin/*`) | P0 |
| View all orgs, users, orders (SYSTEM_ADMIN) | P0 |
| Subscription expiry check middleware | P0 |
| Plan limits: `max_pages`, `max_users` | P0 |
| Basic analytics: orders/day, messages/day | P1 |
| Support ticket placeholder (SYSTEM_MANAGER) | P2 |

**Exit criteria:** Expired subscription blocks agent; admin can view cross-org data.

---

### Phase 10 — Hardening & Launch Prep (Week 12)

| Task | Priority |
|------|----------|
| Rate limiting (express-rate-limit) | P0 |
| Request validation audit (all endpoints) | P0 |
| Integration tests for webhook + order flow | P0 |
| Dead letter queue for failed jobs | P0 |
| Structured logging + correlation IDs | P0 |
| API documentation (OpenAPI / Scalar) | P1 |
| Staging Facebook app + test page | P0 |
| Load test webhook endpoint | P1 |

---

## 5. Module Specifications

| Module | Responsibility | Key Tables | Queues Used |
|--------|---------------|------------|-------------|
| `auth` | Login, register, tokens | users (via Better Auth) | — |
| `users` | Team members, invites | users | notification |
| `roles` | RBAC guards | — | — |
| `subscriptions` | Plans, billing dates | plans, subscriptions | — |
| `facebook` | OAuth, pages, webhooks | facebook_pages, page_analysis_logs | facebook |
| `products` | Catalog, variants, images | products, product_variants, product_images | embedding |
| `knowledge-base` | Documents, FAQs, search | knowledge_base_documents | embedding |
| `ai-agent` | Config, keywords, activation | ai_agent_configs, keyword_triggers | ai |
| `comments` | Comment processing | messages, conversations | facebook, ai |
| `messenger` | Messenger processing | messages, conversations, customers | facebook, ai |
| `orders` | Order lifecycle | orders, order_items | order, notification |
| `inventory` | Stock rules | products | order |
| `courier` | Provider adapters | courier_integrations | courier |
| `analytics` | Aggregated metrics | — | — |
| `notifications` | Email, push, in-app | — | notification |
| `admin` | Platform administration | all | — |

---

## 6. API Design Conventions

### Base URL

```
/api/v1
```

### Response Envelope

```json
{
  "success": true,
  "data": { },
  "meta": { "requestId": "uuid" }
}
```

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable message",
    "details": []
  },
  "meta": { "requestId": "uuid" }
}
```

### HTTP Status Codes

| Code | Usage |
|------|-------|
| 200 | Success |
| 201 | Created |
| 400 | Validation error |
| 401 | Unauthenticated |
| 403 | Forbidden (RBAC) |
| 404 | Not found |
| 409 | Conflict (duplicate webhook, etc.) |
| 429 | Rate limited |
| 500 | Internal error |

### Pagination

```
GET /api/v1/orders?page=1&limit=20&sort=-created_at
```

### Multi-Tenancy

Every business route requires `organization_id` from JWT. Repositories **always** filter by org. System admin routes use explicit `?organizationId=` override.

---

## 7. Database & Migrations

### Extensions

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
```

### Migration Workflow

```bash
npm run db:generate   # drizzle-kit generate
npm run db:migrate    # drizzle-kit migrate
npm run db:seed       # plans, system admin
```

### Sensitive Columns (encrypt before store)

- `facebook_pages.access_token`
- `courier_integrations.api_key`
- `courier_integrations.api_secret`

### Indexes (add during Phase 3+)

```sql
-- Vector similarity (HNSW recommended for scale)
CREATE INDEX ON knowledge_base_documents USING hnsw (embedding vector_cosine_ops);

-- Tenant queries
CREATE INDEX ON orders (organization_id, status, created_at DESC);
CREATE INDEX ON messages (conversation_id, created_at);
CREATE UNIQUE INDEX ON facebook_pages (facebook_page_id);
```

### Idempotency Table (webhook dedup)

```sql
webhook_events (
  id uuid PK,
  provider varchar,        -- 'facebook'
  external_event_id varchar UNIQUE,
  payload jsonb,
  processed_at timestamp
)
```

---

## 8. Authentication & RBAC

### Roles (from `ERD.md` / `RBAC.md`)

**Platform:** `SYSTEM_ADMIN`, `SYSTEM_MANAGER`  
**Organization:** `OWNER`, `MANAGER`, `SUPPORT_AGENT`, `ORDER_MANAGER`

### Guard Flow

```
Request → JWT Verify → Load User + Org → Role Check → Permission Check → Controller
```

### Permission Storage (MVP)

Code-based mapping in `src/common/rbac/`:

- `permissions.ts` — enum of all permissions
- `roles.ts` — role definitions
- `access-map.ts` — `Role → Permission[]`

### Middleware Usage

```typescript
router.post('/products', authenticate, requirePermission('can_manage_products'), createProduct);
```

---

## 9. Event & Queue Architecture

### Queues (BullMQ)

| Queue | Worker File | Handles |
|-------|-------------|---------|
| `facebook` | `facebook.worker.ts` | Comments, messages, page events |
| `ai` | `ai.worker.ts` | AI responses, order extraction, intent |
| `embedding` | `embedding.worker.ts` | Product/page/FAQ embeddings |
| `order` | `order.worker.ts` | Order create, status updates |
| `courier` | `courier.worker.ts` | Booking, tracking |
| `notification` | `notification.worker.ts` | Owner alerts, customer messages |

### Event Naming

`DOMAIN_ACTION` — e.g. `MESSAGE_RECEIVED`, `ORDER_CONFIRMED`

### Publisher Pattern

```typescript
// Controller / Webhook (thin)
await eventBus.publish('MESSAGE_RECEIVED', { pageId, senderId, text, externalId });

// Worker (fat)
await messageWorker.process(job);
```

### Job Options (defaults)

```typescript
{
  attempts: 3,
  backoff: { type: 'exponential', delay: 2000 },
  removeOnComplete: 1000,
  removeOnFail: 5000,
}
```

---

## 10. Facebook Integration

### Webhook Controller Rules

1. Validate `X-Hub-Signature-256`
2. Parse payload
3. Dedup by `entry[].id` + `timestamp`
4. Publish event(s)
5. Return `200` immediately

### Graph API Version

Pin to `v21.0` (update quarterly).

### Required Permissions

- `pages_manage_metadata`
- `pages_read_engagement`
- `pages_messaging`
- `pages_manage_posts` (comment replies)

### Subscription Fields

`messages`, `messaging_postbacks`, `feed`, `comments`

---

## 11. RAG / AI Pipeline

### Knowledge Priority (never reverse)

1. Manual Training  
2. Business Configuration  
3. Product Data  
4. FAQ Data  
5. Facebook Page Analysis  

### Retrieval

- Embed customer question (OpenAI `text-embedding-3-small`)
- Vector search top-k = 5, filtered by `page_id`
- Build context block with priority ordering
- Generate with system prompt: **use retrieved context only**

### Hallucination Guard

If confidence low or no relevant chunks → Bengali handoff message + `HUMAN_HANDOFF_REQUIRED` event.

### OpenAI Models (MVP)

| Task | Model |
|------|-------|
| Embeddings | `text-embedding-3-small` |
| Chat / Reply | `gpt-4o-mini` |
| Order extraction | `gpt-4o-mini` (structured JSON output) |

---

## 12. Real-Time (Socket.io)

### Namespaces

`/dashboard` — authenticated org users

### Events (server → client)

| Event | Payload |
|-------|---------|
| `page:analysis:progress` | `{ pageId, status, percent }` |
| `order:created` | `{ order }` |
| `order:updated` | `{ order }` |
| `conversation:message` | `{ conversationId, message }` |
| `agent:status` | `{ pageId, status }` |

### Auth

JWT passed on socket handshake; join room `org:{organizationId}`.

---

## 13. Security Checklist

- [ ] Helmet + CORS whitelist
- [ ] Rate limit auth and webhook endpoints
- [ ] Encrypt tokens and API secrets at rest
- [ ] Webhook signature verification
- [ ] SQL injection prevention (parameterized queries via Drizzle)
- [ ] Input validation on all endpoints (Zod)
- [ ] Org isolation on every DB query
- [ ] Audit log for admin actions (Phase 9)
- [ ] Secrets in env only, never committed
- [ ] HTTPS enforced in production

---

## 14. Testing Strategy

| Layer | Tool | Focus |
|-------|------|-------|
| Unit | Vitest | Services, RBAC, chunking, order state machine |
| Integration | Vitest + Testcontainers | DB repositories, queue job processing |
| API | Supertest | Auth flows, CRUD, permission guards |
| Webhook | Fixture replay | Facebook payload samples, idempotency |
| E2E | Manual + staging FB page | Full comment → order → courier flow |

### Critical Test Scenarios

1. Webhook returns 200 before worker completes
2. Duplicate webhook does not create duplicate orders
3. Expired subscription blocks `MESSAGE_RECEIVED` processing
4. RBAC: SUPPORT_AGENT cannot delete products
5. RAG returns handoff when no chunks match

---

## 15. DevOps & Environments

### Local Development

```bash
docker compose up -d          # postgres + redis
cd server && cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev                   # API server
npm run worker:dev            # BullMQ workers (separate process)
```

### Environment Variables

See `server/.env.example` for full list.

### Processes (Production)

| Process | Command |
|---------|---------|
| API | `node dist/server.js` |
| Workers | `node dist/jobs/index.js` |
| Migrations | Run on deploy before traffic |

### Suggested Hosting

- API + Workers: Railway / Render / AWS ECS
- PostgreSQL: Neon / Supabase / RDS (with pgvector)
- Redis: Upstash / ElastiCache

---

## 16. Phase Deliverables Checklist

| Phase | Deliverable | Status |
|-------|-------------|--------|
| 0 | Server skeleton, schema, queues | 🟡 In Progress |
| 1 | Auth + organizations | ⬜ Pending |
| 2 | Facebook OAuth + webhook | ⬜ Pending |
| 3 | Page analysis + RAG foundation | ⬜ Pending |
| 4 | Products + inventory | ⬜ Pending |
| 5 | AI agent config | ⬜ Pending |
| 6 | Comment + Messenger automation | ⬜ Pending |
| 7 | Order management | ⬜ Pending |
| 8 | Courier integration | ⬜ Pending |
| 9 | Admin + subscriptions | ⬜ Pending |
| 10 | Hardening + launch | ⬜ Pending |

---

## References

| Document | Purpose |
|----------|---------|
| [prd.md](./prd.md) | Product requirements & module list |
| [ERD.md](./ERD.md) | Database schema |
| [RBAC.md](./RBAC.md) | Permission matrix |
| [queue.md](./queue.md) | Queue & event flows |
| [facebookwebhook.md](./facebookwebhook.md) | Webhook handling rules |
| [RAGpiple.md](./RAGpiple.md) | RAG pipeline design |

---

*Last updated: Phase 0 setup — server scaffold created in `server/`.*
