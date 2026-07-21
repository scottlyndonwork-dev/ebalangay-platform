# 04-API.md

**eBalangay — API Design Guide**

> This document is the permanent API contract for eBalangay. It is subordinate to [00-VISION.md](00-VISION.md), [01-PRODUCT.md](01-PRODUCT.md), [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), [15-GLOSSARY.md](15-GLOSSARY.md), [02-ARCHITECTURE.md](02-ARCHITECTURE.md), and [03-DATABASE.md](03-DATABASE.md). Where an implementation disagrees with this document, this document is correct.
>
> This document contains **no controller code, no DTOs, no NestJS code, and no implementation** — it defines resource shapes, endpoint contracts, and standards only, at the level a backend engineer, frontend engineer, QA engineer, or AI coding agent needs to build against consistently.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [API Philosophy](#api-philosophy)
3. [API Design Principles](#api-design-principles)
4. [Platform-Independent API Design](#platform-independent-api-design)
5. [REST Design Standards](#rest-design-standards)
6. [API Naming Standards](#api-naming-standards)
7. [API Versioning Strategy](#api-versioning-strategy)
8. [Request Standards](#request-standards)
9. [Response Standards](#response-standards)
10. [Error Handling Standards](#error-handling-standards)
11. [Pagination Strategy](#pagination-strategy)
12. [Filtering Strategy](#filtering-strategy)
13. [Sorting Strategy](#sorting-strategy)
14. [Searching Strategy](#searching-strategy)
15. [Field Selection Strategy](#field-selection-strategy)
16. [Bulk Operations](#bulk-operations)
17. [Rate Limiting](#rate-limiting)
18. [Idempotency Strategy](#idempotency-strategy)
19. [API Security](#api-security)
20. [Module APIs](#module-apis)
21. [File Upload Standards](#file-upload-standards)
22. [Image Standards](#image-standards)
23. [Webhook Standards](#webhook-standards)
24. [Event API Standards](#event-api-standards)
25. [Background Jobs](#background-jobs)
26. [API Monitoring](#api-monitoring)
27. [API Logging](#api-logging)
28. [API Documentation Standards](#api-documentation-standards)
29. [API Testing Strategy](#api-testing-strategy)
30. [API Performance Guidelines](#api-performance-guidelines)
31. [API Security Checklist](#api-security-checklist)
32. [API Governance](#api-governance)
33. [Future API Evolution](#future-api-evolution)

---

## Executive Summary

eBalangay exposes a single, versioned REST API that fronts the Modular Monolith described in [02-ARCHITECTURE.md](02-ARCHITECTURE.md). Every client surface — Consumer app, Merchant Dashboard, POS, Admin Console — consumes the same contract, so behavior is consistent across every actor defined in [15-GLOSSARY.md § Identity, Access & Security](15-GLOSSARY.md). This document defines that contract: naming, versioning, request/response shape, error format, security, and the endpoint surface of every module — so that no two engineers, or an engineer and an AI coding agent, ever have to guess how an endpoint should behave.

## API Philosophy

The API is a direct expression of the domain, not a convenience wrapper around database tables. Every resource name, every endpoint, and every error code must trace to a concept in [15-GLOSSARY.md](15-GLOSSARY.md) and a rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md). An API consumer should be able to predict an endpoint's shape from the domain model alone, without reading implementation code.

## API Design Principles

- **Resource-oriented, not action-oriented.** The API models nouns (Orders, Products) with standard verbs (HTTP methods), not custom RPC-style actions, except where a business action has no natural resource shape (e.g., cancelling an Order is an update to its status, not a bespoke endpoint pattern).
- **One contract, many clients.** No client-specific API variants — Web, Mobile, POS, and, in the future, Desktop and Partner/Public API consumers all call the same endpoints under the same rules, differentiated only by [Authorization](#api-security). See [Platform-Independent API Design](#platform-independent-api-design).
- **Predictable over clever.** Consistent structure across modules is valued over locally optimal shortcuts.
- **Fail loud, fail clear.** Every error is typed and traceable to a business rule or validation failure — never a bare stack trace or generic message.
- **Offline-aware by design.** Endpoints touching Orders, Inventory, and POS are designed knowing a client may replay a queued, time-displaced request (see [02-ARCHITECTURE.md § Offline-First Strategy](02-ARCHITECTURE.md#offline-first-strategy)).

---

## Platform-Independent API Design

> **New in v2.0.** eBalangay's client population expanded from Web to Web + Mobile + future Desktop/Partner/Public APIs, per [02-ARCHITECTURE.md § API Consumers](02-ARCHITECTURE.md#api-consumers). **No endpoint in this document changed as a result** — this API was already platform-independent by design; this section makes that explicit and states what "platform-independent" actually guarantees.

| Guarantee | What It Means |
|---|---|
| No platform-specific endpoint variants | There is no `/v1/mobile/orders` alongside `/v1/orders` — every client calls the same `/v1/orders` |
| No platform-specific response shape | A response is not reshaped based on a `User-Agent` or client type header; every consumer gets the same documented shape from [Module APIs](#module-apis) |
| No platform-specific business rule | Authorization, validation, and business-rule enforcement are identical regardless of which client issued the request — a Mobile-originated Order follows exactly the same ORD-001 rules as a Web-originated one |
| Client differentiation is Authentication/Authorization-scoped only | The only legitimate reason a request behaves differently is the authenticated actor's Role and permissions (per [API Security](#api-security)), never which app they're using |
| Idempotency and offline-awareness apply identically | Mobile's offline queue (per [02-ARCHITECTURE.md § Offline Mobile Strategy](02-ARCHITECTURE.md#offline-mobile-strategy)) and POS's offline queue use the exact same [Idempotency Strategy](#idempotency-strategy) — there is one offline-replay contract, not two |

### Platform Consumption Table

| Consumer | Access Path |
|---|---|
| Web (`apps/web`) | Via `packages/api-client`, per [02-ARCHITECTURE.md § Shared Package Architecture](02-ARCHITECTURE.md#shared-package-architecture) |
| Mobile (`apps/mobile`) | Via the same `packages/api-client` — no separate mobile SDK or endpoint set |
| Future Desktop | Will consume the same contract through the same package |
| Future Partner APIs | A scoped Permission subset of this same contract (see [Future API Evolution § Partner APIs](#future-api-evolution)), never a separately designed API |
| Future Public APIs | Same pattern as Partner APIs, introduced only once platform trust and demand justify it |

> **Callout:** The fact that adding Mobile required zero changes to this document is the strongest evidence that [API Design Principles § One contract, many clients](#api-design-principles) was a real constraint, not a slogan.

---

## REST Design Standards

| Standard | Rule |
|---|---|
| Resource-oriented design | URIs represent resources (`/orders`), never verbs (`/createOrder`) |
| Consistency | Every module follows the same resource, pagination, filtering, and error conventions defined in this document |
| Predictability | The same resource always returns the same shape regardless of which endpoint retrieved it |
| Idempotency | All `PUT`, `DELETE`, and explicitly designated `POST` operations (e.g., payment confirmation) are safe to retry without duplicating effect — see [Idempotency Strategy](#idempotency-strategy) |
| Statelessness | Every request carries all context needed to process it (via Authentication token and explicit parameters); the server holds no client session state between requests |
| Versioning | Every endpoint is served under an explicit version prefix — see [API Versioning Strategy](#api-versioning-strategy) |

---

## API Naming Standards

| Aspect | Rule | Example |
|---|---|---|
| URI Naming | lowercase, kebab-case, resource-plural | `/purchase-orders` |
| Resource Naming | Matches [15-GLOSSARY.md](15-GLOSSARY.md) terms exactly — no synonyms | `/merchants`, never `/vendors` |
| Pluralization | Collection endpoints are always plural | `/products`, `/riders` |
| HTTP Methods | `GET` (read), `POST` (create), `PATCH` (partial update), `PUT` (full replace, rare), `DELETE` (soft-delete/deactivate, never physical delete of business data) | `PATCH /orders/{id}/status` |
| Query Parameters | snake_case, explicit, documented per endpoint | `?status=confirmed&sort=-created_at` |
| Headers | Standard HTTP headers plus platform-specific `X-` headers only where no standard header applies (e.g., `X-Correlation-Id`) | See [Request Standards](#request-standards) |

---

## API Versioning Strategy

- **URI Versioning:** every endpoint is prefixed `/v1/...`. This is chosen over header-based versioning because it is unambiguous to every client type, including simple POS devices with minimal HTTP tooling.
- **Backward Compatibility:** a version is never broken once released — new fields are additive and optional; removing or repurposing a field requires a new version.
- **Deprecation Strategy:** a deprecated endpoint is marked in documentation and returns a `Deprecation` response header pointing to its replacement, with a minimum notice period before removal.
- **Sunset Policy:** a deprecated version is only removed after (a) the minimum notice period has elapsed and (b) telemetry confirms no active client traffic remains on it.

### API Decision: URI Versioning over Header-Based Versioning

| Aspect | Detail |
|---|---|
| WHY | Simplicity and debuggability matter more than versioning elegance for a small team and heterogeneous clients (Consumer app, POS, future partner integrations) |
| Benefits | Trivially visible in logs, browser, and any HTTP client; no ambiguity about which version served a request |
| Trade-offs | URI "pollution" with version segments; cannot version at finer-than-endpoint granularity |
| Future Impact | Straightforward to support multiple concurrent versions during migrations, e.g., a `/v2` rollout for [GraphQL Readiness](#future-api-evolution) coexisting with `/v1` |

---

## Request Standards

| Element | Standard |
|---|---|
| Headers | `Authorization`, `Content-Type`, `Accept`, `X-Correlation-Id`, `Idempotency-Key` (where applicable) |
| Authentication | Bearer token issued by the Identity module, required on every endpoint except explicitly public ones (registration, login) |
| Authorization | Enforced per [API Security](#api-security), scoped to the caller's Role per [13-BUSINESS-RULES.md § RBAC](13-BUSINESS-RULES.md#roles-permissions--rbac) |
| Correlation IDs | Every request carries or is assigned an `X-Correlation-Id`, propagated through logs across module boundaries per [02-ARCHITECTURE.md § Logging](02-ARCHITECTURE.md#logging) |
| Content Types | `application/json` for all standard payloads; `multipart/form-data` only for [File Upload Standards](#file-upload-standards) |
| Validation | Every request body is schema-validated at the API boundary before reaching any Application Service, per [02-ARCHITECTURE.md § Backend Architecture](02-ARCHITECTURE.md#backend-architecture) |

## Response Standards

- **Success Responses** wrap the resource (or collection) in a consistent envelope carrying `data` and, where applicable, `meta` (pagination, etc.).
- **Error Responses** follow the single standard shape defined in [Error Handling Standards](#error-handling-standards).
- **Pagination** metadata (see [Pagination Strategy](#pagination-strategy)) is always returned alongside collection responses.
- **Metadata** includes request correlation ID and API version served.
- **Links** (HATEOAS-lite): collection responses include `next`/`previous` pagination links where relevant; deep hypermedia linking is not adopted at this stage (see [Future API Evolution](#future-api-evolution)).

| Response Field | Purpose |
|---|---|
| `data` | The requested resource or collection |
| `meta` | Pagination, correlation ID, API version |
| `errors` | Present only on error responses, per [Error Handling Standards](#error-handling-standards) |

---

## Error Handling Standards

### Standard Error Format

| Field | Purpose |
|---|---|
| `code` | A stable, documented error code (e.g., `ORDER_CANNOT_BE_CANCELLED`) |
| `message` | Human-readable explanation, safe to display or log |
| `details` | Optional structured context (e.g., which field failed validation) |
| `correlationId` | Ties the error to a specific request for support/debugging |

| Error Category | HTTP Status | Example |
|---|---|---|
| Validation Errors | 400 | Missing required field, malformed input |
| Authentication Errors | 401 | Missing or invalid token |
| Authorization Errors | 403 | Authenticated but not permitted (RBAC failure) |
| Business Errors | 409 or 422 | Violates a rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), e.g., cancelling an Order already Preparing |
| Conflict Errors | 409 | Duplicate registration, stock reservation conflict |
| Internal Errors | 500 | Unexpected system failure — never exposes internal detail to the client |

> **Callout:** Every Business Error's `code` must be traceable to a specific Rule ID in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) (e.g., `code: "ORD-002_CANCELLATION_WINDOW_CLOSED"`), so the API itself documents which business rule rejected the request.

---

## Pagination Strategy

Cursor-based pagination is used for all collection endpoints (`?cursor=...&limit=...`), chosen over offset pagination because Orders, Products, and Notifications are high-write, frequently-appended collections where offset pagination would produce inconsistent pages under concurrent writes. Every collection response includes `meta.nextCursor` and `meta.hasMore`.

## Filtering Strategy

Filters are expressed as explicit query parameters matching documented resource fields (e.g., `?status=confirmed&storeId=...`), never a generic free-form query language. Each module's endpoint table (see [Module APIs](#module-apis)) documents its supported filters.

## Sorting Strategy

Sorting uses a single `sort` parameter with a field name, optionally prefixed with `-` for descending order (e.g., `?sort=-created_at`). Only fields explicitly documented per resource are sortable, to keep query performance predictable per [03-DATABASE.md § Indexing Strategy](03-DATABASE.md#indexing-strategy).

## Searching Strategy

Text search (e.g., Product/Store discovery for the Marketplace) uses a dedicated `?q=` parameter routed to the full-text search indexes defined in [03-DATABASE.md § Indexing Strategy](03-DATABASE.md#indexing-strategy), kept separate from structured `Filtering Strategy` parameters.

## Field Selection Strategy

Clients may request a reduced field set via `?fields=` on read endpoints where payload size matters for mobile/low-bandwidth conditions (per [00-VISION.md § Guiding Principles — Mobile-first](00-VISION.md#guiding-principles)); omission of the parameter returns the full standard resource shape.

## Bulk Operations

Bulk endpoints (e.g., bulk Product upload for a Merchant) accept an array payload and return a per-item result array, so a partial failure in one item never silently fails or blocks the rest. Bulk operations are explicitly rate-limited more conservatively than single-resource operations (see [Rate Limiting](#rate-limiting)).

## Rate Limiting

Rate limits are applied per authenticated actor and per endpoint sensitivity class (read, write, payment-related), using Redis as the limiting store per [02-ARCHITECTURE.md § Caching Strategy](02-ARCHITECTURE.md#caching-strategy). Limits protect platform stability and are never used as a monetization lever at this stage.

> **Callout — Offline POS Sync Is Exempt From Standard Write Rate Limits:** `/v1/pos/sync` accepts a batch of queued Offline POS sales that may have accumulated over an extended connectivity outage (per [13-BUSINESS-RULES.md § POS-001](13-BUSINESS-RULES.md#pos)). Applying the standard per-endpoint write rate limit here would throttle or reject a legitimate reconnection sync — directly violating the Offline-First Non-Negotiable in [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) at precisely the moment it matters most. `/v1/pos/sync` is instead limited by a batch-size ceiling calibrated to realistic queued-sale volume, not a request-rate ceiling, and is never blocked solely for arriving as a large burst.

## Idempotency Strategy

State-changing requests that are safe to retry (Order creation, Payment confirmation) accept an `Idempotency-Key` header; a repeated request with the same key returns the original result rather than creating a duplicate effect. This is essential for the Offline-First reality described in [02-ARCHITECTURE.md § Offline-First Strategy](02-ARCHITECTURE.md#offline-first-strategy), where a client may legitimately resend a request after a connectivity gap without knowing if the first attempt succeeded.

---

## API Security

| Layer | Standard |
|---|---|
| Authentication | Bearer tokens issued by Identity module per [02-ARCHITECTURE.md § Authentication Architecture](02-ARCHITECTURE.md#authentication-architecture) |
| Authorization | RBAC enforced at every endpoint per [13-BUSINESS-RULES.md § RBAC](13-BUSINESS-RULES.md#roles-permissions--rbac) and [02-ARCHITECTURE.md § Authorization Architecture](02-ARCHITECTURE.md#authorization-architecture) |
| RBAC | Role determines the default endpoint surface visible/permitted to a caller |
| Scopes | Reserved for future partner/third-party API tokens with narrower-than-Role access (see [Future API Evolution](#future-api-evolution)) |
| Permissions | Enforced per-resource-instance (e.g., a Merchant may only modify their own Store), not merely per-endpoint |
| Input Validation | Schema validation at the API boundary, per [Request Standards](#request-standards) |
| Output Sanitization | No internal field, error stack trace, or unrelated actor's data is ever returned in a response |
| Rate Limiting | See [Rate Limiting](#rate-limiting) |
| Abuse Prevention | Suspicious patterns (e.g., repeated failed Authentication, rapid duplicate Order attempts) are flagged for Administrator review per [13-BUSINESS-RULES.md § Platform Rules](13-BUSINESS-RULES.md#platform-rules) |

---

## Module APIs

> Endpoint tables list representative, contractually significant endpoints per module — the full exhaustive list is maintained in the generated OpenAPI specification (see [API Documentation Standards](#api-documentation-standards)), which this document governs.

### Identity

| Purpose | Manage authentication and actor identity across all account types |
|---|---|
| Main Resources | `/auth`, `/sessions` |
| Permissions | Public for registration/login; self-service for session management |
| Business Rules | [13-BUSINESS-RULES.md § Customer/Merchant Registration](13-BUSINESS-RULES.md#customer-management) |
| Error Conditions | Invalid credentials, expired session, duplicate identity |

| Endpoint | Method | Purpose |
|---|---|---|
| `/v1/auth/register` | POST | Register a new actor identity |
| `/v1/auth/login` | POST | Authenticate and obtain a session token |
| `/v1/auth/logout` | POST | Invalidate current session |
| `/v1/sessions/current` | GET | Retrieve current session/actor context |

### Users, Roles, Permissions

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/users/{id}` | GET | Retrieve a User profile | Self, Admin | RBAC-001 | Not found, forbidden |
| `/v1/users/{id}` | PATCH | Update own profile | Self | CUST-004 | Validation failure |
| `/v1/roles` | GET | List available Roles | Admin, Super Admin | RBAC-001 | Forbidden |
| `/v1/users/{id}/roles` | PATCH | Assign/change a User's Role | Admin, Super Admin | RBAC-002 | Invalid role for context |

### Merchants

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/merchants` | POST | Submit Merchant registration | Public (authenticated User) | MERCH-002 | Duplicate merchant identity |
| `/v1/merchants/{id}` | GET | Retrieve Merchant profile | Self, Admin | MERCH-001 | Not found |
| `/v1/merchants/{id}/approve` | POST | Approve a pending Merchant | Admin, Super Admin | MERCH-001 | Already approved, missing info |
| `/v1/merchants/{id}/suspend` | POST | Suspend a Merchant | Admin, Super Admin | MERCH-003 | No confirmed violation |
| `/v1/merchants/{id}/reactivate` | POST | Reactivate a suspended Merchant | Admin, Super Admin | MERCH-004 | Unresolved violation |

### Stores, Employees

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/stores` | POST | Create a Store | Merchant | STORE-002 | Merchant not Active |
| `/v1/stores/{id}` | PATCH | Update Store details/hours | Merchant | STORE-004 | Invalid operating hours |
| `/v1/stores/{id}/submit` | POST | Submit Store for Approval | Merchant | STORE-001 | Incomplete listing |
| `/v1/stores/{id}/close` | POST | Permanently close a Store | Merchant | STORE-005 | Open unresolved orders |
| `/v1/stores/{id}/employees` | POST | Add a Store Employee | Merchant | RBAC-002 | Exceeds allowed scope |

### Customers, Addresses

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/customers/{id}` | GET | Retrieve Customer profile | Self, Admin | CUST-004 | Not found |
| `/v1/customers/{id}/addresses` | POST | Add a delivery Address | Self | CUST-005 | Address outside serviced Zone (flagged, not rejected) |
| `/v1/customers/{id}/addresses/{addressId}` | DELETE | Remove an Address | Self | CUST-005 | Address in use by a pending Order |

### Products, Categories, Brands

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/products` | POST | Create a Product listing | Merchant | PROD-001 | Store not Approved, prohibited category |
| `/v1/products/{id}` | PATCH | Edit a Product | Merchant | Decision Table — Can Merchant Edit Product? | Stock reservation conflict on edit |
| `/v1/products` | GET | Browse/search Products | Public | PROD-002 | N/A |
| `/v1/categories` | GET | List approved Category taxonomy | Public | PROD-006 | N/A |
| `/v1/brands` | POST | Register a Brand | Merchant | PROD-006 | Duplicate brand identity |

### Inventory, Warehouses, Suppliers, Purchase Orders

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/inventory/{variantId}` | GET | Retrieve current Stock level | Merchant, Warehouse Staff | INV-002 | Not found |
| `/v1/inventory/{variantId}/adjust` | POST | Record a Stock Adjustment | Merchant, Warehouse Staff | INV-003 | Missing reason, negative resulting stock |
| `/v1/warehouses` | POST | Register a Warehouse | Merchant | INV-007 | N/A |
| `/v1/warehouses/{id}/transfers` | POST | Record a stock Transfer | Warehouse Staff | INV-006 | Destination rejects quantity |
| `/v1/suppliers` | POST | Register a Supplier relationship | Merchant | INV-008 | N/A |
| `/v1/purchase-orders` | POST | Create a Purchase Order to a Supplier | Merchant | INV-008 | Supplier not confirmed |

### Orders

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/orders` | POST | Create an Order from a Cart | Customer | ORD-001 | Insufficient stock, store closed |
| `/v1/orders/{id}` | GET | Retrieve Order detail/status | Customer, Merchant, Rider (assigned) | ORD-005 | Forbidden |
| `/v1/orders/{id}/cancel` | POST | Cancel an Order | Customer, Merchant | ORD-002, Decision Table — Can Customer Cancel Order? | Past cancellation window |
| `/v1/orders/{id}/modify` | PATCH | Request an Order modification | Customer | ORD-004 | Already in Preparing without Merchant consent |
| `/v1/orders/{id}/complete` | POST | Confirm Order completion | Customer, System | ORD-007 | Delivery not yet confirmed |

### Payments, Refunds

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/orders/{id}/payments` | POST | Initiate payment for an Order | Customer | PAY-001 | Order not in PaymentPending |
| `/v1/payments/{id}` | GET | Retrieve Payment status | Customer, Merchant | PAY-002/003/004 | Not found |
| `/v1/payments/{id}/refunds` | POST | Initiate a Refund | Merchant, Admin | PAY-006, Decision Table — When Can Refund Be Issued? | Invalid refund reason |

### Delivery, Riders

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/deliveries/{id}/offer` | GET | Rider views an available Delivery offer | Rider | DEL-001 | Rider unavailable |
| `/v1/deliveries/{id}/accept` | POST | Rider accepts a Delivery | Rider | DEL-001, Decision Table — Can Rider Accept Delivery? | Already on active delivery |
| `/v1/deliveries/{id}/status` | PATCH | Update Delivery status (picked up, in transit, delivered) | Rider | DEL-002 | Invalid state transition |
| `/v1/deliveries/{id}/fail` | POST | Record a failed delivery attempt | Rider | DEL-004 | Missing failure reason |

### Notifications

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/notifications` | GET | Retrieve actor's notification history | Self | NOTIF-004 | N/A |
| `/v1/notifications/{id}/read` | POST | Mark a notification as read | Self | N/A | Not found |

### Analytics, Reports

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/merchants/{id}/analytics` | GET | Retrieve Merchant analytics summary | Merchant, Admin | REP-001/002/003 | Forbidden |
| `/v1/admin/reports/platform` | GET | Retrieve Platform-wide report | Admin, Super Admin | REP-005 | Forbidden |

### CRM, Marketing

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/stores/{id}/customers` | GET | List recognized repeat Customers | Merchant | CRM-001 | Forbidden |
| `/v1/coupons` | POST | Create a Coupon | Merchant | MKT-001 | Invalid validity window |
| `/v1/promotions` | POST | Create a Promotion | Merchant | MKT-002, Decision Table — When Can Stock Be Adjusted? (price interplay) | Negative effective price |
| `/v1/campaigns` | POST | Send a Campaign to past Customers | Merchant | MKT-003 | Recipient opted out |

### POS, Offline Sync

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/pos/sales` | POST | Record a POS sale (online) | Merchant, Store Employee | POS-001 | Insufficient stock |
| `/v1/pos/sync` | POST | Submit a batch of queued Offline POS sales | Merchant, Store Employee | POS-002 | Stock conflict (flagged, not rejected) |
| `/v1/pos/sales/{id}/receipt` | GET | Retrieve a Receipt | Merchant, Customer | POS-003 | Not found |

### Administration

| Endpoint | Method | Purpose | Permissions | Business Rules | Error Conditions |
|---|---|---|---|---|---|
| `/v1/admin/merchants/pending` | GET | List Merchants awaiting Approval | Admin, Super Admin | MERCH-001 | Forbidden |
| `/v1/admin/violations` | POST | Record a confirmed Platform Violation | Admin, Super Admin | PLAT-002 | Insufficient evidence |
| `/v1/admin/audit-logs` | GET | Query Audit Logs | Super Admin | PLAT-005 | Forbidden |
| `/v1/admin/activity-logs` | GET | Query non-consequential Activity Logs for operational visibility | Admin, Super Admin | N/A — internal operational tooling, distinct from the immutable Audit Log | Forbidden |

For every module above, **Future APIs** are added following the same resource-and-rule-driven pattern — no module receives ad hoc, differently-shaped endpoints as it grows.

---

## File Upload Standards

Files (Product images, receipts) are uploaded via a dedicated, size-and-type-restricted endpoint that returns a stable File reference (per [03-DATABASE.md § File](03-DATABASE.md#condensed-domain-models)), stored in Cloudflare R2 per [02-ARCHITECTURE.md § Integration Architecture](02-ARCHITECTURE.md#integration-architecture). Uploads are never embedded as inline base64 payloads in standard JSON requests.

## Image Standards

Product images are validated for format and reasonable size limits before acceptance, and are served through a CDN-backed URL rather than proxied through the API on every read, to protect Performance under mobile/low-bandwidth conditions.

## Webhook Standards

| Provider | Purpose | Standard |
|---|---|---|
| PayMongo | The single payment gateway webhook source for **all** payment confirmation/failure callbacks, including both GCash- and Maya-method payments (see [02-ARCHITECTURE.md § Integration Architecture](02-ARCHITECTURE.md#integration-architecture)) | Signature-verified, idempotent processing keyed to the originating Payment; the payload's `method` field (GCash or Maya) is recorded on the Payment/Transaction, but there is only one webhook handler |
| Firebase | Push Notification delivery receipts | Best-effort, non-blocking to core order flow |
| Future Integrations | Any new provider webhook | Must be signature-verified and idempotent before acceptance into this document's pattern |

> **Callout:** GCash and Maya are payment **methods**, not separate webhook integrations — see the PayMongo callout in [02-ARCHITECTURE.md § Integration Architecture](02-ARCHITECTURE.md#integration-architecture). There is exactly one payment webhook handler to build, test, and monitor.

Every webhook handler validates the sender's signature before processing and treats every payload as untrusted input subject to the same [Request Standards](#request-standards) validation as a client-originated request.

## Event API Standards

Domain and Integration Events defined in [02-ARCHITECTURE.md § Event-Driven Architecture](02-ARCHITECTURE.md#event-driven-architecture) are not directly exposed as public API resources at this stage — they remain internal. If a future partner integration requires event subscription (e.g., webhooks out to a Merchant's own system), it will be introduced as a versioned, opt-in capability under [Future API Evolution](#future-api-evolution), never by exposing internal event internals directly.

## Background Jobs

Long-running or deferred work (Notification dispatch, POS Synchronization batches, Report generation) is never performed synchronously within a request-response cycle. The API accepts the triggering request, enqueues the job via BullMQ per [02-ARCHITECTURE.md § Event-Driven Architecture](02-ARCHITECTURE.md#event-driven-architecture), and returns immediately; clients needing completion status poll or receive a Notification.

## API Monitoring

Every endpoint emits request latency, status code distribution, and error rate metrics to Prometheus/Grafana per [02-ARCHITECTURE.md § Monitoring](02-ARCHITECTURE.md#monitoring), so API health is visible per module, not just platform-wide.

## API Logging

Every request/response pair is logged with its `X-Correlation-Id`, actor identity, endpoint, and outcome, feeding the same Loki-based logging pipeline described in [02-ARCHITECTURE.md § Logging](02-ARCHITECTURE.md#logging) — enabling full request tracing across module boundaries for a single Order or Customer journey.

## API Documentation Standards

The API is documented via an OpenAPI specification generated from the implemented contract and published through Swagger UI for internal and (eventually) partner consumption. Every endpoint's documentation includes at least one representative request/response example. This document (`04-API.md`) is the source of truth for intent and rules; the OpenAPI spec is the source of truth for exact request/response schema — the two must never diverge.

## API Testing Strategy

Every endpoint is covered by contract tests verifying it matches this document's defined shape, and business-rule tests verifying it enforces the relevant rule(s) in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) — including the Decision Tables and Edge Cases documented there. Idempotency and offline-replay behavior are explicitly tested for Orders, Payments, and POS endpoints.

## API Performance Guidelines

Endpoints on the critical path of a live sale (Order creation, Stock reservation, POS recording, Payment confirmation) are held to the strictest latency standard on the platform, consistent with the Performance quality attribute in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes). Read-heavy, non-critical endpoints (Analytics, Reports) may trade some latency for reduced load on transactional data per [03-DATABASE.md § Replication Strategy](03-DATABASE.md#replication-strategy).

## API Security Checklist

- [ ] Every endpoint requires Authentication unless explicitly documented as public
- [ ] Every endpoint enforces Authorization scoped to the specific resource instance, not just the endpoint
- [ ] Every input is schema-validated before reaching Application Services
- [ ] Every error response excludes internal implementation detail
- [ ] Every webhook validates provider signature before processing
- [ ] Every rate-limited endpoint has a documented limit appropriate to its sensitivity
- [ ] Every business-rule rejection returns a `code` traceable to [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md)

## API Governance

Any new endpoint or breaking change to an existing one must be reviewed against this document before release: does it use [15-GLOSSARY.md](15-GLOSSARY.md)-consistent naming, does it follow the standards in this document, and does it trace to a rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md)? Deviations require an explicit, documented exception, not a silent one-off.

## Future API Evolution

- **GraphQL Readiness:** the REST contract's resource and domain-event modeling is deliberately kept clean enough that a GraphQL layer could later be introduced as a query-aggregation facade over the same Application Services, without altering domain logic — addressing complex, multi-resource read needs (e.g., a Merchant Dashboard's combined Order/Inventory/Analytics view) more efficiently as the product matures.
- **Public API Strategy:** a future public-facing API (for Suppliers or third-party integrations) will be a scoped, permission-limited subset of the existing internal contract, not a separately designed system.
- **Partner APIs:** introduced with explicit Scopes (see [API Security](#api-security)) narrower than any internal Role, and rate-limited independently from internal traffic.
- **Developer APIs:** reserved for a later stage of platform maturity, consistent with [00-VISION.md § Long-Term Strategy](00-VISION.md#long-term-strategy) — reach and breadth follow proven trust, not the reverse.
