# 07-DECISIONS.md

**eBalangay — Architecture Decision Record (ADR) Repository**

> This is the permanent record of every major architectural and technical decision behind eBalangay. It is subordinate to [00-VISION.md](00-VISION.md) through [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) for *why*, *what*, and *how* the platform is built — this document exists so that **no future contributor, human or AI, ever has to guess why a decision was made**, or worse, silently re-litigate it without knowing it was already considered and rejected.
>
> This document does not redesign, rewrite, or re-derive the architecture — it records decisions already reflected in the documents above and gives each one a permanent identity (an ADR ID), a status, and a stated condition under which it should be revisited.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [ADR Philosophy](#adr-philosophy)
3. [Decision Framework](#decision-framework)
4. [Core Architecture Decisions](#core-architecture-decisions)
5. [Frontend Decisions](#frontend-decisions)
6. [Mobile Decisions](#mobile-decisions)
7. [Backend Decisions](#backend-decisions)
8. [Authentication Decisions](#authentication-decisions)
9. [Infrastructure Decisions](#infrastructure-decisions)
10. [Database Decisions](#database-decisions)
11. [API Decisions](#api-decisions)
12. [Security Decisions](#security-decisions)
13. [Design Decisions](#design-decisions)
14. [Testing Decisions](#testing-decisions)
15. [Deployment Decisions](#deployment-decisions)
16. [Future Decisions](#future-decisions)
17. [Decision Index](#decision-index)
18. [Governance](#governance)
19. [Continuous Improvement](#continuous-improvement)

---

## Executive Summary

Every technology and architecture choice named across [02-ARCHITECTURE.md](02-ARCHITECTURE.md), [03-DATABASE.md](03-DATABASE.md), [04-API.md](04-API.md), [09-SECURITY.md](09-SECURITY.md), [10-DEPLOYMENT.md](10-DEPLOYMENT.md), [11-TESTING.md](11-TESTING.md), [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md), and [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) was made against a real alternative, not by default or convention. This document is where that reasoning gets a permanent home: an ADR ID, a status, the alternatives that were actually considered and rejected, and — critically — the condition under which the decision should be re-opened. A decision without a stated re-evaluation trigger is a decision nobody is allowed to ever revisit, which is its own kind of technical debt.

## ADR Philosophy

- **Why ADRs exist:** to prevent the single most expensive form of engineering waste — re-deriving, re-arguing, or accidentally reversing a decision because nobody remembers (or ever recorded) why it was made a certain way.
- **When to create one:** any decision that would be expensive to reverse, affects more than one Bounded Context or platform, or was chosen over a real, viable alternative. A routine implementation choice within [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md)'s existing standards does not need its own ADR.
- **Who approves one:** the CTO/Architecture Review Board for decisions affecting core architecture, security, or data; a Staff/Principal Engineer for a decision scoped to one platform or module, with CTO sign-off for anything touching a Non-Negotiable per [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables).
- **ADR lifecycle:** Proposed → Accepted → (eventually) Superseded, Deprecated, or — if never adopted — Rejected. An ADR is never silently edited to look as if it always said something different; a changed decision gets a new ADR that supersedes the old one.
- **ADR numbering convention:** sequential `ADR-XXXX` (four digits, zero-padded), assigned permanently at creation and never reused, even if the ADR is later Rejected or Superseded.
- **ADR status lifecycle:**

| Status | Meaning |
|---|---|
| Proposed | Under consideration; not yet binding |
| Accepted | The current, binding decision |
| Superseded | Replaced by a newer ADR (the newer ADR is cited) |
| Deprecated | No longer recommended for new work, but not yet fully removed from the system |
| Rejected | Considered and explicitly not adopted — recorded so it is never re-proposed without new information |

---

## Decision Framework

Every ADR in this document follows this template. Where an ADR is presented in condensed form (per category tables below), all fourteen fields still apply — condensed form only reduces repetition of boilerplate, never rigor, exactly as [13-BUSINESS-RULES.md § Document Conventions](13-BUSINESS-RULES.md#document-conventions) established for business rules.

| Field | Meaning |
|---|---|
| Decision ID | Permanent `ADR-XXXX` identifier |
| Date | When the decision was made (recorded relative to project start where an absolute date isn't meaningful) |
| Status | Per [ADR Philosophy § ADR Status Lifecycle](#adr-philosophy) |
| Category | Core Architecture / Frontend / Mobile / Backend / Authentication / Infrastructure / Database / API / Security / Design / Testing / Deployment |
| Context | The situation that made a decision necessary |
| Problem Statement | The specific question being answered |
| Decision | What was decided |
| Alternatives Considered | What else was evaluated, and why it lost |
| Pros | Benefits of the chosen option |
| Cons | Trade-offs accepted |
| Risks | What could go wrong as a result |
| Consequences | What this decision constrains or enables downstream |
| Future Review Trigger | The specific, concrete condition under which this ADR should be re-opened |
| Related Documents | Cross-references to the documents this decision is reflected in |

---

## Core Architecture Decisions

### ADR-0001 — Modular Monolith over Microservices at Launch

| Field | Detail |
|---|---|
| Decision ID | ADR-0001 |
| Date | Project inception |
| Status | Accepted |
| Category | Core Architecture |
| Context | eBalangay launches with a small team serving one city, but must not foreclose national, multi-platform scale |
| Problem Statement | How do we get microservice-grade modularity without microservice-grade operational overhead a small team can't sustain? |
| Decision | Build a single deployable backend organized into strictly bounded, independently-testable domain modules (Bounded Contexts), per [02-ARCHITECTURE.md § Modular Monolith Structure](02-ARCHITECTURE.md#modular-monolith-structure) |
| Alternatives Considered | Microservices from day one (rejected: operational overhead disproportionate to team size); unstructured monolith with no module boundaries (rejected: would not survive later extraction) |
| Pros | Single deployable, simpler debugging, no inter-service network latency, faster iteration |
| Cons | Coarser-grained scaling than true microservices; requires discipline to prevent module coupling |
| Risks | Boundary discipline erodes under deadline pressure without enforcement in code review |
| Consequences | Enables later service extraction (see [ADR-0007](#adr-0007--monorepo-architecture-over-polyrepo) and [02-ARCHITECTURE.md § Future Evolution](02-ARCHITECTURE.md#future-evolution)) without a rewrite |
| Future Review Trigger | A specific Bounded Context (most plausibly Orders, Payments, or Delivery) experiences load or team-ownership pressure disproportionate to the rest of the system |
| Related Documents | [02-ARCHITECTURE.md](02-ARCHITECTURE.md), [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) |

### ADR-0002 — API-First Architecture

| Field | Detail |
|---|---|
| Decision ID | ADR-0002 |
| Status | Accepted |
| Category | Core Architecture |
| Context | Multiple first-party clients (Web, Mobile) and future third-party consumers (Partner/Public APIs) must all transact reliably against the same backend |
| Problem Statement | How do we avoid building a client-specific backend contract that fragments as platforms multiply? |
| Decision | Design and version one platform-independent REST contract per [04-API.md](04-API.md) before any client is built against it |
| Alternatives Considered | Backend-for-Frontend (BFF) per client (rejected: multiplies maintenance and risks contract drift between platforms); ad hoc endpoints added per feature as needed (rejected: produces exactly the fragmentation this decision prevents) |
| Pros | One contract, many clients — Mobile required zero API redesign, per [02-ARCHITECTURE.md § API Consumers](02-ARCHITECTURE.md#api-consumers) |
| Cons | Requires more upfront contract design discipline than building endpoints reactively per screen |
| Risks | A client-specific need could tempt a one-off endpoint that breaks the platform-independence guarantee |
| Consequences | Enables [ADR-0008](#adr-0008--multi-platform-architecture) and future Partner/Public API expansion without backend rework |
| Future Review Trigger | A genuine, sustained need for a client-specific data shape that cursor pagination/field selection cannot satisfy |
| Related Documents | [04-API.md](04-API.md), [02-ARCHITECTURE.md](02-ARCHITECTURE.md) |

### ADR-0003 — Domain-Driven Design

| Field | Detail |
|---|---|
| Decision ID | ADR-0003 |
| Status | Accepted |
| Category | Core Architecture |
| Context | [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) encodes complex, interdependent business logic (Order/Payment/Inventory state machines) that must not leak into infrastructure or framework code |
| Problem Statement | How do we guarantee business logic stays correct, testable, and traceable as the system grows? |
| Decision | Structure every Bounded Context's backend code as Entities, Value Objects, Aggregates, Domain Services, and Domain Events per [02-ARCHITECTURE.md § Domain-Driven Design](02-ARCHITECTURE.md#domain-driven-design), each traceable to a Rule ID |
| Alternatives Considered | Transaction Script (logic embedded directly in controllers/services) — rejected: does not scale to the rule complexity in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) without becoming unreadable |
| Pros | Business rules are unit-testable without infrastructure; a Domain object with no traceable Rule ID is immediately recognizable as suspect |
| Cons | More upfront modeling effort than a simpler CRUD-style approach |
| Risks | Over-applying DDD patterns to genuinely simple CRUD data invites unnecessary complexity |
| Consequences | Every new feature's implementation cost includes identifying its Aggregate boundary, not just its data shape |
| Future Review Trigger | A Bounded Context's Domain layer consistently proves harder to test or reason about than a simpler pattern would have been |
| Related Documents | [02-ARCHITECTURE.md](02-ARCHITECTURE.md), [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) |

### ADR-0004 — Event-Driven Architecture for Cross-Module Effects

| Field | Detail |
|---|---|
| Decision ID | ADR-0004 |
| Status | Accepted |
| Category | Core Architecture |
| Context | Modules must react to each other's state changes (e.g., Orders confirming triggers Notifications) without becoming tightly coupled |
| Problem Statement | How do cross-module effects happen without one module's uptime/latency blocking another's? |
| Decision | Use Domain/Integration Events over BullMQ/Redis for non-critical-path cross-module effects, per [02-ARCHITECTURE.md § Event-Driven Architecture](02-ARCHITECTURE.md#event-driven-architecture) |
| Alternatives Considered | Direct synchronous calls between modules (rejected: couples module uptime and creates cascading latency) |
| Pros | Modules stay decoupled; a slow downstream concern never blocks the triggering request |
| Cons | Introduces eventual consistency for non-critical effects; requires Dead Letter Queue monitoring discipline |
| Risks | Event schema drift between producer and consumer if not covered by Contract Tests (per [11-TESTING.md § Contract Testing](11-TESTING.md#contract-testing)) |
| Consequences | The same event contracts become the integration mechanism if a context is later extracted per [ADR-0001](#adr-0001--modular-monolith-over-microservices-at-launch) |
| Future Review Trigger | Event volume or Dead Letter Queue growth suggests the current Redis-backed queue no longer suffices — see [ADR-F05](#future-decisions) |
| Related Documents | [02-ARCHITECTURE.md](02-ARCHITECTURE.md), [10-DEPLOYMENT.md](10-DEPLOYMENT.md) |

### ADR-0005 — Offline-First Strategy

| Field | Detail |
|---|---|
| Decision ID | ADR-0005 |
| Status | Accepted |
| Category | Core Architecture |
| Context | Philippine MSME environments experience frequent connectivity gaps; a lost sale to connectivity is a Non-Negotiable failure per [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) |
| Problem Statement | How does POS (and now Mobile Delivery status) keep working, and reconcile correctly, without connectivity? |
| Decision | Client-local queueing with deterministic, sequence-preserving Synchronization and surfaced (never silent) conflict resolution, per [02-ARCHITECTURE.md § Offline-First Strategy](02-ARCHITECTURE.md#offline-first-strategy) |
| Alternatives Considered | Requiring connectivity for all sales (rejected outright — violates the Non-Negotiable); best-effort local caching with silent conflict auto-resolution (rejected: risks masking real business errors like overselling) |
| Pros | Zero lost sales across outages; conflicts are never hidden from the Merchant |
| Cons | Significant engineering complexity in reconciliation logic and testing (per [11-TESTING.md § Offline-First Testing](11-TESTING.md#offline-first-testing)) |
| Risks | Named explicitly in [01-PRODUCT.md § Risks](01-PRODUCT.md#risks) as the platform's single hardest technical risk |
| Consequences | Every endpoint touching Orders/Inventory/POS must be designed idempotent-safe for replay, per [04-API.md § Idempotency Strategy](04-API.md#idempotency-strategy) |
| Future Review Trigger | Extended-offline-duration support (multi-day queues) is required as rural connectivity data accumulates |
| Related Documents | [02-ARCHITECTURE.md](02-ARCHITECTURE.md), [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), [11-TESTING.md](11-TESTING.md) |

### ADR-0006 — Cloud-Native Design

| Field | Detail |
|---|---|
| Decision ID | ADR-0006 |
| Status | Accepted |
| Category | Core Architecture |
| Context | A small team cannot operate self-managed infrastructure at the reliability bar the platform requires |
| Problem Statement | How do we get production-grade reliability without a dedicated infrastructure team? |
| Decision | Stateless, containerized application services backed by managed PostgreSQL, Redis, and object storage, per [02-ARCHITECTURE.md § Deployment Architecture](02-ARCHITECTURE.md#deployment-architecture) and [10-DEPLOYMENT.md](10-DEPLOYMENT.md) |
| Alternatives Considered | Self-managed database/cache on raw VMs (rejected: operational burden disproportionate to team size) |
| Pros | Managed services absorb patching, backup, and failover complexity |
| Cons | Modest cost premium over self-managed infrastructure |
| Risks | Vendor-specific managed-service limitations could surface at very high scale |
| Consequences | Enables horizontal scale-out of stateless containers independently of data-layer scaling |
| Future Review Trigger | Managed-service cost or limitations become disproportionate at Mindanao/Philippines-stage scale |
| Related Documents | [02-ARCHITECTURE.md](02-ARCHITECTURE.md), [10-DEPLOYMENT.md](10-DEPLOYMENT.md) |

### ADR-0007 — Monorepo Architecture over Polyrepo

| Field | Detail |
|---|---|
| Decision ID | ADR-0007 |
| Status | Accepted |
| Category | Core Architecture |
| Context | Web, Mobile, and future Desktop must share business logic, types, and validation atomically, per [ADR-0008](#adr-0008--multi-platform-architecture) |
| Problem Statement | How do we guarantee a Business Rule or type change reaches every platform simultaneously, without three separate release processes drifting apart? |
| Decision | Single monorepo — `apps/*` (thin platform shells) and `packages/*` (all shared logic) — per [14-CODING-STANDARDS.md § Repository Standards](14-CODING-STANDARDS.md#repository-standards) |
| Alternatives Considered | Polyrepo per app with published shared npm packages (rejected: cross-cutting changes require coordinated multi-repo releases, exactly the drift risk this decision prevents) |
| Pros | One PR can update a Business Rule and every consumer of it together; one version of truth for shared types/tokens |
| Cons | Requires disciplined package boundaries; mobile build tooling adds CI complexity a web-only monorepo wouldn't have |
| Risks | A monorepo without enforced package boundaries becomes a monolith of a different, less-visible kind |
| Consequences | Enables the "Thin Apps, Fat Packages" discipline in [02-ARCHITECTURE.md § Monorepo Architecture](02-ARCHITECTURE.md#monorepo-architecture) |
| Future Review Trigger | Repository scale or build times degrade developer experience beyond what tooling improvements can address |
| Related Documents | [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md), [02-ARCHITECTURE.md](02-ARCHITECTURE.md) |

### ADR-0008 — Multi-Platform Architecture (Web, Mobile, Future Desktop)

| Field | Detail |
|---|---|
| Decision ID | ADR-0008 |
| Status | Accepted |
| Category | Core Architecture |
| Context | Customers, Merchants, and Riders reach eBalangay through different device realities — a desk, a counter, a moving vehicle |
| Problem Statement | How do we serve every device context without building and maintaining separate products per platform? |
| Decision | One platform, multiple thin client renderers (Web, Mobile, future Desktop) sharing one backend and one set of `packages/*`, per [02-ARCHITECTURE.md § Mobile Architecture](02-ARCHITECTURE.md#mobile-architecture) and [§ Shared Package Architecture](02-ARCHITECTURE.md#shared-package-architecture) |
| Alternatives Considered | Web-only with a wrapped WebView "app" (rejected: cannot satisfy genuine native capability needs — Camera, Location, Secure Store — that Rider/Merchant personas require); fully separate mobile product/team (rejected: duplicates business logic, directly violating the Engineering Rule against platform-specific business logic) |
| Pros | Zero backend/database/business-rule redesign required per platform, per [03-DATABASE.md § Client-Agnostic Design](03-DATABASE.md#client-agnostic-design) |
| Cons | `packages/ui` must maintain platform-adapted rendering per component instead of one universal renderer |
| Risks | Device fragmentation (see [11-TESTING.md § Mobile Testing](11-TESTING.md#mobile-testing)) |
| Consequences | Enables the app-extraction path in [14-CODING-STANDARDS.md § Architecture Decision: App Extraction from Web and Mobile](14-CODING-STANDARDS.md#architecture-decision-app-extraction-from-web-and-mobile) |
| Future Review Trigger | Genuine Desktop demand emerges, or a specific surface (Admin, Rider, Merchant) outgrows its shared app |
| Related Documents | [02-ARCHITECTURE.md](02-ARCHITECTURE.md), [01-PRODUCT.md](01-PRODUCT.md), [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) |

---

## Frontend Decisions

| ADR ID | Technology | WHY | Alternatives Considered | Trade-offs | Long-Term Impact / Review Trigger |
|---|---|---|---|---|---|
| ADR-0009 | Next.js | App Router gives Server/Client Component control needed for the Performance tier in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes) on modest connections | Remix (rejected: smaller ecosystem for this team's needs); plain Vite SPA (rejected: no built-in server rendering for SEO-relevant Marketplace pages) | Framework-specific conventions (App Router) must be learned by every frontend contributor | Review if Next.js's release cadence introduces breaking changes disproportionate to migration effort |
| ADR-0010 | React | Shared component/rendering model between Web (via Next.js) and Mobile (via React Native), per [ADR-0008](#adr-0008--multi-platform-architecture) | Vue/Svelte (rejected: no equivalent-maturity native mobile counterpart, breaking the multi-platform sharing goal) | React's ecosystem churn requires ongoing dependency maintenance | Review only if React Native itself is ever replaced |
| ADR-0011 | TypeScript | Type safety across `packages/types` is what lets client/server contract drift be caught at compile time, per [02-ARCHITECTURE.md § Shared Package Architecture](02-ARCHITECTURE.md#shared-package-architecture) | Plain JavaScript (rejected: no compile-time contract safety, directly undermining [ADR-0002](#adr-0002--api-first-architecture)'s guarantee) | Slightly higher authoring overhead than untyped JS | Not expected to be revisited |
| ADR-0012 | Tailwind CSS | Utility-first styling maps directly to [12-DESIGN-SYSTEM.md § Design Tokens](12-DESIGN-SYSTEM.md#design-tokens) without a separate CSS-in-JS runtime cost | CSS Modules (rejected: less token-enforcement leverage); styled-components (rejected: runtime CSS-in-JS cost on modest devices) | Utility class verbosity in markup | Review if token-to-utility-class mapping becomes unwieldy at scale |
| ADR-0013 | shadcn/ui | Copy-owned (not npm-dependency) component primitives let [12-DESIGN-SYSTEM.md § Component Library](12-DESIGN-SYSTEM.md#component-library) fully own and adapt every component's implementation | Full component library dependency (e.g., MUI) (rejected: harder to reconcile with a from-scratch token system and adds bundle weight) | Copy-owned components mean upstream fixes must be manually pulled | Review if maintenance burden of owned components grows disproportionate |
| ADR-0014 | TanStack Query | Shared server-state caching/invalidation layer usable identically on Web and Mobile via `packages/api-client` | Redux Toolkit Query (rejected: heavier global-state model than needed for primarily server-state caching); SWR (rejected: less mature mutation/offline-aware ecosystem) | Adds a dependency and its own caching-lifecycle learning curve | Not expected to be revisited absent a major React ecosystem shift |
| ADR-0015 | React Hook Form | Performant, minimal re-render form handling shared across Web and Mobile via `packages/validation` schemas | Formik (rejected: heavier re-render behavior at the form-field level) | Slight learning curve for uncontrolled-input mental model | Not expected to be revisited |
| ADR-0016 | Zod | Single schema definition usable for both client-side and server-side (NestJS Pipe) validation, per [14-CODING-STANDARDS.md § Shared Package Standards](14-CODING-STANDARDS.md#shared-package-standards) | Yup (rejected: weaker TypeScript type-inference integration); class-validator alone (rejected: not naturally shareable with frontend form validation) | Requires consistent schema authoring discipline across `packages/validation` | Review only if a stronger TypeScript-native validation library emerges |

---

## Mobile Decisions

| ADR ID | Technology | WHY | Alternatives Considered | Trade-offs | Long-Term Impact / Review Trigger |
|---|---|---|---|---|---|
| ADR-0017 | React Native | Shares TypeScript, `packages/*` business logic, and much of the component model with Web, per [ADR-0008](#adr-0008--multi-platform-architecture) | Flutter (rejected: Dart ecosystem doesn't share code with the React/TypeScript web stack, defeating the shared-package goal); Native Android + Native iOS separately (rejected: doubles engineering cost for a small team, per [01-PRODUCT.md § Product Constraints](01-PRODUCT.md#product-constraints)); Ionic (rejected: WebView-based rendering doesn't meet the native performance/feel bar for Rider/POS use) | Some native customization requires ejecting from Expo's managed workflow | Review if a specific native capability consistently can't be met within React Native's ecosystem |
| ADR-0018 | Expo | Managed workflow removes most native build/tooling burden from a small team; ships OTA updates for JS-only changes | Bare React Native (rejected at this stage: more native tooling burden than the team needs to own yet) | Managed workflow constrains some deep native customization until/unless ejected | Review if a required native capability outgrows Expo's managed workflow — see [14-CODING-STANDARDS.md § Architecture Decision: React Native + Expo](14-CODING-STANDARDS.md#react-native--expo-standards) |
| ADR-0019 | Expo Router | Mirrors the Next.js App Router philosophy so navigation structure is conceptually consistent across Web and Mobile, per [14-CODING-STANDARDS.md § React Native & Expo Standards](14-CODING-STANDARDS.md#react-native--expo-standards) | React Navigation directly (rejected: less aligned with the file-system routing convention already chosen for Web) | Newer library than React Navigation with a smaller (but growing) community | Review if Expo Router's maturity fails to keep pace with feature needs |

---

## Backend Decisions

| ADR ID | Technology | WHY | Alternatives Considered | Trade-offs | Long-Term Impact / Review Trigger |
|---|---|---|---|---|---|
| ADR-0020 | NestJS | Opinionated module/DI structure maps directly onto [02-ARCHITECTURE.md § Backend Architecture](02-ARCHITECTURE.md#backend-architecture)'s Bounded-Context-per-module design | Express (bare) (rejected: no built-in structure, would require reinventing NestJS's module/Guard/Pipe conventions); Fastify (bare) (rejected: same reasoning; performance gain not decisive at current scale) | Framework opinions must be learned; less flexibility than an unopinionated router | Review only if framework-level performance becomes a proven bottleneck |
| ADR-0021 | Prisma | Type-safe ORM whose generated types integrate directly with `packages/types`, per [03-DATABASE.md](03-DATABASE.md) | Raw SQL/query builder (Knex) (rejected: loses compile-time type safety across the schema); TypeORM (rejected: less consistent migration ergonomics for this team's needs) | Some complex queries require Prisma's raw-query escape hatch | Review if query patterns consistently outgrow Prisma's abstraction |
| ADR-0022 | PostgreSQL | Relational integrity guarantees (transactions, constraints) are required for Order/Payment/Inventory correctness, per [03-DATABASE.md § Data Integrity Rules](03-DATABASE.md#data-integrity-rules) | MongoDB (rejected: weaker native support for the relational, invariant-heavy data eBalangay's Business Rules require); MySQL (rejected: PostgreSQL's richer indexing/extension ecosystem better fits future search/geo needs) | Vertical scaling ceiling reached before a distributed NoSQL store, requiring earlier read-replica/partitioning investment | Review at the Mindanao/Philippines scale stage per [03-DATABASE.md § Multi-City Scaling Strategy](03-DATABASE.md#multi-city-scaling-strategy) |
| ADR-0023 | Redis | Single technology serves both application caching and BullMQ job storage, kept conceptually separate per [02-ARCHITECTURE.md § Caching Strategy](02-ARCHITECTURE.md#caching-strategy) | Memcached (rejected: no native queue-backing capability, would require a second technology for BullMQ) | Redis outage affects both caching and queueing simultaneously, addressed via persistence per [03-DATABASE.md § Backup Strategy](03-DATABASE.md#backup-strategy) | Review if cache and queue workloads grow large enough to justify separate infrastructure |
| ADR-0024 | BullMQ | Redis-native job queue with retry/Dead Letter Queue support fitting [02-ARCHITECTURE.md § Event-Driven Architecture](02-ARCHITECTURE.md#event-driven-architecture) | RabbitMQ (rejected: adds a second infrastructure dependency beyond Redis for a small team to operate); AWS SQS-class managed queue (rejected: ties the platform to a specific cloud ecosystem prematurely) | Tied to Redis's operational characteristics and limits | Review at the point [ADR-F05](#future-decisions) (Message Broker) becomes necessary |

---

## Authentication Decisions

### ADR-0025 — Better Auth for Identity and Session Management

| Field | Detail |
|---|---|
| Decision ID | ADR-0025 |
| Status | Accepted |
| Category | Authentication |
| Context | Every actor type (Customer, Merchant, Rider, Administrator, etc.) must authenticate through one consistent Identity module, per [02-ARCHITECTURE.md § Authentication Architecture](02-ARCHITECTURE.md#authentication-architecture) |
| Problem Statement | How do we get a secure, extensible authentication layer without building and maintaining custom session/credential logic in-house? |
| Decision | Adopt Better Auth as the authentication layer for all platforms, integrated behind `packages/auth`'s platform-agnostic interface, per [02-ARCHITECTURE.md § Shared Package Architecture](02-ARCHITECTURE.md#shared-package-architecture) |
| Alternatives Considered | Custom-built authentication (rejected: reinvents a security-critical wheel a small team shouldn't own from scratch, per [09-SECURITY.md § Security Philosophy](09-SECURITY.md#security-philosophy)); Auth0/Clerk-class hosted identity providers (rejected at this stage: recurring per-user cost less favorable than a self-hosted, TypeScript-native library at current scale; revisit if compliance or scale needs change); Passport.js directly (rejected: lower-level, would require assembling session/credential management Better Auth already provides) |
| Pros | TypeScript-native, integrates directly with the NestJS/Prisma stack; self-hosted avoids per-user vendor cost at current scale |
| Cons | Smaller ecosystem/community maturity than long-established providers like Auth0 |
| Risks | Library-specific bugs or slower security-patch cadence than a large commercial provider |
| Consequences | `packages/auth` abstracts token storage per platform (HTTP-only storage on Web, Expo Secure Store on Mobile) behind one interface, per [09-SECURITY.md § Mobile Security](09-SECURITY.md#mobile-security) |
| Future Review Trigger | Compliance requirements (e.g., enterprise SSO for large Partner integrations) or scale needs exceed what a self-hosted library comfortably supports |
| Related Documents | [09-SECURITY.md](09-SECURITY.md), [02-ARCHITECTURE.md](02-ARCHITECTURE.md), [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) |

---

## Infrastructure Decisions

| ADR ID | Technology | WHY | Alternatives Considered | Trade-offs | Long-Term Impact / Review Trigger |
|---|---|---|---|---|---|
| ADR-0026 | Docker | Immutable, reproducible deployments per [10-DEPLOYMENT.md § Deployment Principles](10-DEPLOYMENT.md#deployment-principles) | Deploying directly onto VMs without containers (rejected: environment drift risk between Development/Staging/Production) | Adds container-image build/maintenance overhead | Review only if a platform-native deployment model (e.g., serverless) proves clearly superior for a specific service |
| ADR-0027 | GitHub Actions | Native integration with the existing GitHub-hosted repository; no separate CI platform to operate | CircleCI/Jenkins (rejected: additional platform to operate and pay for with no clear benefit over native integration) | Tied to GitHub as the source-control host | Review only if source-control host changes |
| ADR-0028 | Vercel (Web hosting) | Purpose-built for Next.js deployment, per-PR preview environments | Self-hosted Next.js on DigitalOcean (rejected: more operational burden for marginal cost savings at current scale) | Split-provider architecture (see [10-DEPLOYMENT.md § Architecture Decision: Split Hosting](10-DEPLOYMENT.md#hosting-architecture)) | Review if cost or latency between Vercel and the DigitalOcean-hosted backend becomes material |
| ADR-0029 | DigitalOcean (Backend hosting) | Cost-appropriate managed container/database/Redis hosting for Butuan-launch scale, per [02-ARCHITECTURE.md § Cost Optimization](02-ARCHITECTURE.md#cost-optimization) | AWS/GCP full-service (rejected at this stage: more capability than currently needed, at higher operational complexity and cost) | Fewer advanced managed-service options than AWS/GCP at very large scale | Review at Mindanao/Philippines-stage scale, or if a specific AWS/GCP-only capability becomes necessary |
| ADR-0030 | Cloudflare R2 | No egress fees for Product images/receipts served via CDN, per [02-ARCHITECTURE.md § Integration Architecture](02-ARCHITECTURE.md#integration-architecture) | AWS S3 (rejected: egress fees materially disadvantage a high-image-volume Marketplace at scale) | Slightly smaller feature set than S3's most advanced capabilities | Review only if a specific S3-only feature becomes necessary |

---

## Database Decisions

> PostgreSQL and Prisma are recorded once, in [Backend Decisions](#backend-decisions) (ADR-0021, ADR-0022) — not duplicated here.

### ADR-0031 — UUIDv7 as the Primary Key Strategy

| Field | Detail |
|---|---|
| Decision ID | ADR-0031 |
| Status | Accepted |
| Category | Database |
| Context | Identifiers must be safely generated offline (Offline POS) and eventually across independently deployed services |
| Problem Statement | Which identifier scheme balances offline-safe generation, index performance, and future service-extraction readiness? |
| Decision | UUIDv7 (time-ordered), generated client-side at Entity creation, per [03-DATABASE.md § UUID Strategy](03-DATABASE.md#uuid-strategy) |
| Alternatives Considered | Auto-incrementing integers (rejected: cannot be safely generated offline or across future independent services); UUIDv4 (rejected: random ordering fragments indexes) |
| Pros | Globally unique, sortable by creation time, index-friendly, safe for offline generation |
| Cons | Slightly larger storage footprint than integers |
| Risks | Minimal — UUIDv7 is a well-understood, standards-track format |
| Consequences | Enables Offline POS to assign a permanent, valid Order/Sale ID before ever reaching the server |
| Future Review Trigger | Not expected to be revisited absent a fundamental identifier-scheme shift industry-wide |
| Related Documents | [03-DATABASE.md](03-DATABASE.md) |

### ADR-0032 — Soft Deletes for Business-Meaningful Entities

| Field | Detail |
|---|---|
| Decision ID | ADR-0032 |
| Status | Accepted |
| Category | Database |
| Context | Orders, Merchants, Stores, and Products must remain reconcilable indefinitely for disputes and audit, per [13-BUSINESS-RULES.md § Data Retention](13-BUSINESS-RULES.md#platform-rules) |
| Problem Statement | How do we let an entity become "inactive" without destroying historical integrity? |
| Decision | Status/lifecycle fields (Terminated, Permanently Closed, Delisted) represent inactivity; hard deletes are never used for business-meaningful entities, per [03-DATABASE.md § Soft Delete Strategy](03-DATABASE.md#soft-delete-strategy) |
| Alternatives Considered | Hard deletion with a separate archive table (rejected: adds complexity without benefit over an in-place status field); generic boolean `is_deleted` flag (rejected: loses the specific lifecycle meaning a real status conveys) |
| Pros | Historical Order/Report integrity preserved indefinitely; matches each entity's real [13-BUSINESS-RULES.md § State Machines](13-BUSINESS-RULES.md#state-machines) |
| Cons | Slightly larger table sizes over time compared to hard deletion |
| Risks | Requires disciplined query filtering to exclude inactive records from default views |
| Consequences | Reports and Audit Logs remain reconcilable indefinitely, satisfying PLAT-004/PLAT-005 |
| Future Review Trigger | Table growth from retained soft-deleted rows becomes a proven performance concern — see [03-DATABASE.md § Partitioning Strategy](03-DATABASE.md#partitioning-strategy) |
| Related Documents | [03-DATABASE.md](03-DATABASE.md), [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) |

### ADR-0033 — Immutable Audit Logs as a Separate Schema

| Field | Detail |
|---|---|
| Decision ID | ADR-0033 |
| Status | Accepted |
| Category | Database |
| Context | Every consequential action must be permanently, verifiably attributable, per [13-BUSINESS-RULES.md § PLAT-005](13-BUSINESS-RULES.md#platform-rules) |
| Problem Statement | How do we guarantee an audit trail can never be altered or deleted, even by an Administrator? |
| Decision | A dedicated, append-only `audit` schema, written to but never updated/deleted by any application code path, per [03-DATABASE.md § Audit Logging Strategy](03-DATABASE.md#audit-logging-strategy) |
| Alternatives Considered | Recording audit events as a field/flag on the business table itself (rejected: mixes transactional and audit concerns and is trivially alterable alongside the record it describes) |
| Pros | Audit Logs remain trustworthy even under a compromised Administrator account, satisfying [09-SECURITY.md § Security Objectives — Accountability](09-SECURITY.md#security-objectives) |
| Cons | A second write path (business table + audit schema) for every consequential action |
| Risks | Missing an audit write for a new action type if not covered by the [Code Review Checklist](14-CODING-STANDARDS.md#code-review-checklist) |
| Consequences | Supports dispute resolution and security incident investigation as first-class, always-available capabilities |
| Future Review Trigger | Audit Log volume requires dedicated partitioning/archival strategy beyond what [03-DATABASE.md § Partitioning Strategy](03-DATABASE.md#partitioning-strategy) currently anticipates |
| Related Documents | [03-DATABASE.md](03-DATABASE.md), [09-SECURITY.md](09-SECURITY.md) |

---

## API Decisions

| ADR ID | Decision | WHY | Alternatives Considered | Trade-offs | Long-Term Impact / Review Trigger |
|---|---|---|---|---|---|
| ADR-0034 | REST over GraphQL/gRPC | Simple, cacheable, universally understood by every client type including simple POS devices, per [04-API.md § REST Design Standards](04-API.md#rest-design-standards) | GraphQL (rejected for now: query-aggregation flexibility not yet needed at current client complexity — reserved as [ADR-F02](#future-decisions)); gRPC (rejected: poor native browser support, unsuitable for Web/Mobile-first clients) | Over/under-fetching on complex combined views (e.g., Merchant Dashboard's multi-resource summary) | Review if a genuinely complex multi-resource read need justifies [ADR-F02](#future-decisions) |
| ADR-0035 | URI-based Versioning | Unambiguous across every client type, easy to debug in logs/browser | Header-based versioning (rejected: less visible/debuggable for heterogeneous clients including POS) | URI "pollution" with version segments | Review if concurrent-version support becomes operationally burdensome |
| ADR-0036 | Cursor-based Pagination | Consistent pagination under concurrent writes to high-write collections (Orders, Notifications), per [04-API.md § Pagination Strategy](04-API.md#pagination-strategy) | Offset pagination (rejected: produces inconsistent pages under concurrent writes) | Cannot jump to an arbitrary page number | Not expected to be revisited |
| ADR-0037 | Explicit Query-Parameter Filtering | Predictable, indexable query patterns per [03-DATABASE.md § Indexing Strategy](03-DATABASE.md#indexing-strategy) | A generic free-form query language (rejected: unpredictable performance characteristics, harder to secure) | Less flexible than an open query language for power users | Review if Reporting/Analytics needs outgrow structured filtering |
| ADR-0038 | Standard Error Format with Rule-ID-Traceable Codes | Every Business Error is traceable to a specific [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) rule, per [04-API.md § Error Handling Standards](04-API.md#error-handling-standards) | Generic HTTP status codes with free-text messages only (rejected: not machine-parseable or rule-traceable) | Requires discipline to keep every new Business Error mapped to a real Rule ID | Not expected to be revisited |

---

## Security Decisions

| ADR ID | Decision | WHY | Alternatives Considered | Trade-offs | Long-Term Impact / Review Trigger |
|---|---|---|---|---|---|
| ADR-0039 | RBAC | Matches [13-BUSINESS-RULES.md § Roles, Permissions & RBAC](13-BUSINESS-RULES.md#roles-permissions--rbac) exactly; simplest model that satisfies the platform's actual permission complexity | Attribute-Based Access Control (ABAC) (rejected at this stage: added flexibility not yet justified by real permission complexity) | Less fine-grained than ABAC for hypothetical future edge cases | Review if permission requirements grow more contextual/dynamic than Role-based scoping can express |
| ADR-0040 | JWT (Bearer Tokens) | Stateless, works uniformly across Web, Mobile, and future Desktop without server-side session storage per request | Server-side session storage (rejected: adds a stateful dependency the API Layer's Statelessness principle explicitly avoids, per [04-API.md § REST Design Standards](04-API.md#rest-design-standards)) | Token revocation before natural expiry requires an explicit mechanism (short-lived tokens + refresh rotation) | Not expected to be revisited absent a fundamental auth-model shift |
| ADR-0041 | Encryption at Rest and in Transit (platform-wide) | Payment, identity, and business-verification data are the highest-stakes assets in the system, per [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) | Encryption only for "sensitive" fields, unencrypted elsewhere (rejected: inconsistent protection creates unclear boundaries and risk of missed fields) | Minor performance overhead from encryption/decryption | Not expected to be revisited |
| ADR-0042 | Centralized Secrets Management via Environment Configuration | No credential is ever hardcoded or committed, per [09-SECURITY.md § Secrets Management](09-SECURITY.md#secrets-management) | Config files committed to a private repo (rejected: private is not the same as secure; increases blast radius of any repo compromise) | Requires environment-provisioning discipline per deployment target | Review if secret volume/rotation frequency outgrows current environment-variable-based tooling |
| ADR-0043 | Zero Trust at Every API Boundary | No request is trusted by network origin alone, regardless of client (Web, Mobile, POS, internal service call), per [09-SECURITY.md § Security Principles](09-SECURITY.md#security-principles) | Perimeter-trust model (internal network calls implicitly trusted) (rejected: a single compromised internal service would otherwise have unchecked lateral access) | Every internal call pays an authentication/authorization check cost | Not expected to be revisited |

---

## Design Decisions

| ADR ID | Decision | WHY | Alternatives Considered | Trade-offs | Long-Term Impact / Review Trigger |
|---|---|---|---|---|---|
| ADR-0044 | Semantic Design Tokens (not raw values) | Enables Dark Mode and future rebrand without touching component code, per [12-DESIGN-SYSTEM.md § Color System](12-DESIGN-SYSTEM.md#color-system) | Raw hex/pixel values inline per component (rejected: any theme change would require a full component audit) | Requires upfront token-authoring discipline before the first component is built | Not expected to be revisited |
| ADR-0045 | Mobile-First Design Baseline | The primary, often-only computer a Philippine MSME owner has is a phone, per [00-VISION.md § Guiding Principles](00-VISION.md#guiding-principles) | Desktop-first design compressed down to mobile (rejected: produces compromised mobile experiences for the platform's actual primary use case) | Some desktop-specific density/power-user affordances require deliberate enhancement work rather than being the default | Not expected to be revisited |
| ADR-0046 | WCAG 2.2 AA as the Minimum Bar (No Exceptions) | Accessibility is a Guiding Principle, not a nice-to-have, per [00-VISION.md § Guiding Principles](00-VISION.md#guiding-principles); applies even to internal Admin tooling | A lower bar for internal-only tools (rejected: internal staff deserve the same accessibility guarantee as external users) | Requires accessibility verification on every component, including low-visibility internal ones | Not expected to be revisited |
| ADR-0047 | One Shared Design System Across Web, Mobile, and Future Desktop | Prevents three platforms from silently diverging into three different-feeling products, per [12-DESIGN-SYSTEM.md § Platform-Specific Adaptations](12-DESIGN-SYSTEM.md#platform-specific-adaptations) | A separate mobile-native design language (rejected: breaks brand consistency and duplicates design decision-making per platform) | `packages/ui` maintains platform-adapted rendering per component instead of one universal renderer | Review if a future platform's idiomatic expectations genuinely can't be reconciled with the shared token contract |

---

## Testing Decisions

| ADR ID | Decision | WHY | Alternatives Considered | Trade-offs | Long-Term Impact / Review Trigger |
|---|---|---|---|---|---|
| ADR-0048 | Pyramid-Shaped Test Suite (Unit-heavy, E2E-light) | A small team cannot afford a suite dominated by slow, flaky E2E tests, per [11-TESTING.md § Testing Pyramid](11-TESTING.md#testing-pyramid) | Inverted pyramid / E2E-heavy suite (rejected: slow feedback loops disproportionate to team size); "Ice cream cone" (mostly manual testing) (rejected: doesn't scale with release frequency) | Requires discipline to keep Domain logic unit-testable without Infrastructure dependencies | Review if Contract Tests need to grow disproportionately as Bounded Contexts are extracted into services |
| ADR-0049 | Continuous Testing in CI (Every Commit) | Fail Fast — a failing test blocks merge immediately, per [14-CODING-STANDARDS.md § Quality Gates](14-CODING-STANDARDS.md#quality-gates) | Testing only before release (rejected: defects surface too late, more expensive to fix) | Requires CI infrastructure investment from Phase 0 | Not expected to be revisited |
| ADR-0050 | Automation-First, Manual-Targeted | Anything automatable is automated; manual testing reserved for exploratory/judgment work, per [11-TESTING.md § Engineering Quality Principles](11-TESTING.md#engineering-quality-principles) | Manual-first with automation as an afterthought (rejected: doesn't scale, inconsistent coverage) | Requires upfront investment in test infrastructure before feature velocity picks up | Not expected to be revisited |
| ADR-0051 | Qualitative Rule-ID Coverage over Raw Percentage Target | A Rule ID either has a real test proving its Normal and Exception Flow, or it doesn't — a percentage number can be gamed with meaningless assertions | Chasing a fixed line/branch coverage percentage (rejected: incentivizes coverage theater over meaningful business-rule verification) | Harder to summarize in a single dashboard number than a coverage percentage | Not expected to be revisited |

---

## Deployment Decisions

| ADR ID | Decision | WHY | Alternatives Considered | Trade-offs | Long-Term Impact / Review Trigger |
|---|---|---|---|---|---|
| ADR-0052 | Immutable, Zero-Downtime Deployment Strategy | A deployment must never cause a Merchant to lose a POS sale mid-transaction, per [10-DEPLOYMENT.md § Deployment Principles](10-DEPLOYMENT.md#deployment-principles) | In-place server patching (rejected: risks partial, inconsistent deployment state) | Requires rolling/blue-green deployment tooling investment | Not expected to be revisited |
| ADR-0053 | Six-Stage Environment Strategy (Local, Dev, Testing, Staging, Production, Sandbox) | Each stage serves a distinct, necessary purpose — from individual iteration to third-party integration testing without touching real data, per [10-DEPLOYMENT.md § Environment Strategy](10-DEPLOYMENT.md#environment-strategy) | Two-environment model (Dev/Prod only) (rejected: no safe place to validate against Production-like conditions or test third-party integrations in isolation) | More environments to provision and keep in parity | Review if environment count creates more overhead than value at larger team scale |
| ADR-0054 | Prometheus/Grafana for Metrics | Self-hosted, cost-appropriate at current scale, integrates with the existing container-based deployment | A fully managed observability SaaS (rejected at this stage: recurring cost not yet justified versus self-hosted at Butuan-launch scale) | Self-hosting requires the team to operate the observability stack itself | Review if self-hosted operational burden exceeds a managed alternative's cost premium |
| ADR-0055 | Loki for Structured Log Aggregation | Correlates with the same Grafana dashboard surface as metrics, avoiding a third disconnected tool | A separate log-only SaaS (e.g., a dedicated logging vendor) (rejected: fragments observability across disconnected tools) | Self-hosted, same operational trade-off as ADR-0054 | Same trigger as ADR-0054 |
| ADR-0056 | Automated Backups with Mandatory Restore Testing | An untested backup is not considered a valid backup, per [03-DATABASE.md § Backup Strategy](03-DATABASE.md#backup-strategy) | Backup-only, assumed-valid (rejected: an unverified backup is a false sense of security) | Restore testing consumes engineering time on a recurring schedule | Not expected to be revisited |
| ADR-0057 | Tiered Disaster Recovery Priority (Payments/Orders First) | Recovery effort must match business criticality, per [02-ARCHITECTURE.md § Disaster Recovery](02-ARCHITECTURE.md#disaster-recovery) | Uniform recovery priority across all data (rejected: treats Analytics data as equally urgent as unrecovered Payment state, which is not true) | Requires an explicit, rehearsed recovery runbook rather than an implicit "restore everything" plan | Not expected to be revisited |

---

## Future Decisions

> These are **not yet ADRs** — no decision has been made. They are recorded here as placeholders with their trigger condition, so that when the moment comes, the decision is made deliberately against real evidence, never reactively.

| ADR ID | Topic | Status | Trigger Condition |
|---|---|---|---|
| ADR-F01 | Microservices Migration | Future | A specific Bounded Context (per [ADR-0001](#adr-0001--modular-monolith-over-microservices-at-launch)) experiences load or team-ownership pressure the Modular Monolith can no longer absorb |
| ADR-F02 | GraphQL Layer | Future | A genuinely complex, multi-resource read need (e.g., a combined Order/Inventory/Analytics Dashboard view) proves REST's over/under-fetching costly enough to justify a query-aggregation facade, per [04-API.md § Future API Evolution](04-API.md#future-api-evolution) |
| ADR-F03 | AI Services | Future | Per [00-VISION.md § Strategic Pillars — AI](00-VISION.md#strategic-pillars), only once the platform's core loop is proven at scale — never before, per [01-PRODUCT.md § Out of Scope](01-PRODUCT.md#out-of-scope) |
| ADR-F04 | Dedicated Search Engine | Future | Marketplace/Catalog search volume or relevance needs outgrow PostgreSQL's native full-text search per [03-DATABASE.md § Indexing Strategy](03-DATABASE.md#indexing-strategy) |
| ADR-F05 | Dedicated Message Broker (beyond Redis/BullMQ) | Future | Event volume or delivery-guarantee needs outgrow what Redis-backed BullMQ can reliably provide, per [ADR-0004](#adr-0004--event-driven-architecture-for-cross-module-effects) |
| ADR-F06 | Event Streaming Platform (Kafka-class) | Future | Cross-context event volume reaches a scale where a durable, replayable log (not just a queue) becomes necessary — plausible only at Philippines-wide scale |
| ADR-F07 | Multi-Region Deployment | Future | A specific geographic market's latency or regulatory requirements justify it, per [10-DEPLOYMENT.md § Future Infrastructure Evolution](10-DEPLOYMENT.md#future-infrastructure-evolution) — not before |
| ADR-F08 | Kubernetes Adoption | Future | Container orchestration needs (multi-service scaling, complex deployment topologies) outgrow what managed container hosting on DigitalOcean can provide, most plausibly alongside [ADR-F01](#future-decisions) |

---

## Decision Index

| ADR ID | Title | Status | Category | Related Documents |
|---|---|---|---|---|
| ADR-0001 | Modular Monolith over Microservices at Launch | Accepted | Core Architecture | 02-ARCHITECTURE.md |
| ADR-0002 | API-First Architecture | Accepted | Core Architecture | 04-API.md |
| ADR-0003 | Domain-Driven Design | Accepted | Core Architecture | 02-ARCHITECTURE.md, 13-BUSINESS-RULES.md |
| ADR-0004 | Event-Driven Architecture | Accepted | Core Architecture | 02-ARCHITECTURE.md |
| ADR-0005 | Offline-First Strategy | Accepted | Core Architecture | 02-ARCHITECTURE.md, 13-BUSINESS-RULES.md |
| ADR-0006 | Cloud-Native Design | Accepted | Core Architecture | 02-ARCHITECTURE.md, 10-DEPLOYMENT.md |
| ADR-0007 | Monorepo Architecture | Accepted | Core Architecture | 14-CODING-STANDARDS.md |
| ADR-0008 | Multi-Platform Architecture | Accepted | Core Architecture | 02-ARCHITECTURE.md, 01-PRODUCT.md |
| ADR-0009 | Next.js | Accepted | Frontend | 02-ARCHITECTURE.md, 14-CODING-STANDARDS.md |
| ADR-0010 | React | Accepted | Frontend | 14-CODING-STANDARDS.md |
| ADR-0011 | TypeScript | Accepted | Frontend | 14-CODING-STANDARDS.md |
| ADR-0012 | Tailwind CSS | Accepted | Frontend | 12-DESIGN-SYSTEM.md |
| ADR-0013 | shadcn/ui | Accepted | Frontend | 12-DESIGN-SYSTEM.md |
| ADR-0014 | TanStack Query | Accepted | Frontend | 02-ARCHITECTURE.md |
| ADR-0015 | React Hook Form | Accepted | Frontend | 14-CODING-STANDARDS.md |
| ADR-0016 | Zod | Accepted | Frontend | 14-CODING-STANDARDS.md |
| ADR-0017 | React Native | Accepted | Mobile | 02-ARCHITECTURE.md, 14-CODING-STANDARDS.md |
| ADR-0018 | Expo | Accepted | Mobile | 14-CODING-STANDARDS.md |
| ADR-0019 | Expo Router | Accepted | Mobile | 14-CODING-STANDARDS.md |
| ADR-0020 | NestJS | Accepted | Backend | 02-ARCHITECTURE.md |
| ADR-0021 | Prisma | Accepted | Backend | 03-DATABASE.md |
| ADR-0022 | PostgreSQL | Accepted | Backend | 03-DATABASE.md |
| ADR-0023 | Redis | Accepted | Backend | 02-ARCHITECTURE.md |
| ADR-0024 | BullMQ | Accepted | Backend | 02-ARCHITECTURE.md |
| ADR-0025 | Better Auth | Accepted | Authentication | 09-SECURITY.md |
| ADR-0026 | Docker | Accepted | Infrastructure | 10-DEPLOYMENT.md |
| ADR-0027 | GitHub Actions | Accepted | Infrastructure | 10-DEPLOYMENT.md |
| ADR-0028 | Vercel | Accepted | Infrastructure | 10-DEPLOYMENT.md |
| ADR-0029 | DigitalOcean | Accepted | Infrastructure | 10-DEPLOYMENT.md |
| ADR-0030 | Cloudflare R2 | Accepted | Infrastructure | 02-ARCHITECTURE.md |
| ADR-0031 | UUIDv7 Primary Keys | Accepted | Database | 03-DATABASE.md |
| ADR-0032 | Soft Deletes | Accepted | Database | 03-DATABASE.md |
| ADR-0033 | Immutable Audit Logs | Accepted | Database | 03-DATABASE.md, 09-SECURITY.md |
| ADR-0034 | REST over GraphQL/gRPC | Accepted | API | 04-API.md |
| ADR-0035 | URI-based Versioning | Accepted | API | 04-API.md |
| ADR-0036 | Cursor-based Pagination | Accepted | API | 04-API.md |
| ADR-0037 | Explicit Query-Parameter Filtering | Accepted | API | 04-API.md |
| ADR-0038 | Standard Error Format | Accepted | API | 04-API.md |
| ADR-0039 | RBAC | Accepted | Security | 13-BUSINESS-RULES.md, 09-SECURITY.md |
| ADR-0040 | JWT | Accepted | Security | 09-SECURITY.md |
| ADR-0041 | Encryption at Rest/Transit | Accepted | Security | 09-SECURITY.md |
| ADR-0042 | Centralized Secrets Management | Accepted | Security | 09-SECURITY.md |
| ADR-0043 | Zero Trust | Accepted | Security | 09-SECURITY.md |
| ADR-0044 | Semantic Design Tokens | Accepted | Design | 12-DESIGN-SYSTEM.md |
| ADR-0045 | Mobile-First Design | Accepted | Design | 00-VISION.md, 12-DESIGN-SYSTEM.md |
| ADR-0046 | WCAG 2.2 AA Minimum | Accepted | Design | 12-DESIGN-SYSTEM.md |
| ADR-0047 | One Shared Design System | Accepted | Design | 12-DESIGN-SYSTEM.md |
| ADR-0048 | Pyramid-Shaped Test Suite | Accepted | Testing | 11-TESTING.md |
| ADR-0049 | Continuous Testing in CI | Accepted | Testing | 14-CODING-STANDARDS.md |
| ADR-0050 | Automation-First Testing | Accepted | Testing | 11-TESTING.md |
| ADR-0051 | Qualitative Rule-ID Coverage | Accepted | Testing | 11-TESTING.md |
| ADR-0052 | Zero-Downtime Deployment | Accepted | Deployment | 10-DEPLOYMENT.md |
| ADR-0053 | Six-Stage Environment Strategy | Accepted | Deployment | 10-DEPLOYMENT.md |
| ADR-0054 | Prometheus/Grafana Metrics | Accepted | Deployment | 10-DEPLOYMENT.md |
| ADR-0055 | Loki Log Aggregation | Accepted | Deployment | 10-DEPLOYMENT.md |
| ADR-0056 | Automated Backups + Restore Testing | Accepted | Deployment | 03-DATABASE.md, 10-DEPLOYMENT.md |
| ADR-0057 | Tiered Disaster Recovery Priority | Accepted | Deployment | 02-ARCHITECTURE.md, 10-DEPLOYMENT.md |
| ADR-F01 | Microservices Migration | Future | Core Architecture | 02-ARCHITECTURE.md |
| ADR-F02 | GraphQL Layer | Future | API | 04-API.md |
| ADR-F03 | AI Services | Future | Core Architecture | 00-VISION.md |
| ADR-F04 | Dedicated Search Engine | Future | Database | 03-DATABASE.md |
| ADR-F05 | Dedicated Message Broker | Future | Core Architecture | 02-ARCHITECTURE.md |
| ADR-F06 | Event Streaming Platform | Future | Core Architecture | 02-ARCHITECTURE.md |
| ADR-F07 | Multi-Region Deployment | Future | Deployment | 10-DEPLOYMENT.md |
| ADR-F08 | Kubernetes Adoption | Future | Infrastructure | 10-DEPLOYMENT.md |

---

## Governance

- **Who can propose ADRs:** any engineer or Claude Code session may propose one, per [05-CLAUDE.md § Claude's Responsibilities](05-CLAUDE.md#claudes-responsibilities) — flagging a gap or a needed decision is encouraged, not gatekept.
- **Approval workflow:** Core Architecture, Security, and Database-category ADRs require CTO/Architecture Review Board sign-off; Frontend, Mobile, Backend, Design, and Testing-category ADRs scoped to one platform/module may be approved by a Staff/Principal Engineer, escalating to the CTO if the decision touches a Non-Negotiable per [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables).
- **Review cadence:** every Accepted ADR is revisited at its stated Future Review Trigger, and additionally whenever a [06-ROADMAP.md](06-ROADMAP.md) phase transition or Go/No-Go evaluation touches its category.
- **Deprecation process:** an ADR is marked Deprecated (not deleted) when its decision is no longer recommended for new work but existing usage hasn't yet migrated away — it remains visible so nobody mistakes lingering old usage for current guidance.
- **Superseding ADRs:** a changed decision is recorded as a **new** ADR ID that explicitly states which prior ADR it supersedes; the superseded ADR's Status is updated to `Superseded (see ADR-XXXX)` — its original content is never rewritten to look as if it always said the new thing.

## Continuous Improvement

This ADR repository grows the same way every other approved eBalangay document does: additively, and only through the same rigor that produced its first 57 entries — a new decision is proposed, reasoned about against real alternatives, and only then Accepted, never retroactively justified after the fact. As [06-ROADMAP.md](06-ROADMAP.md)'s phases progress and the [Future Decisions](#future-decisions) placeholders above are eventually triggered, each becomes a full ADR following this same template — Context, Problem Statement, real Alternatives Considered, and a concrete Future Review Trigger of its own. A decision recorded here without that rigor is a decision this document has failed to do its job for.
