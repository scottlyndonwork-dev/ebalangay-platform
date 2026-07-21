# 14-CODING-STANDARDS.md

**eBalangay — Engineering Coding Standards**

> This is the permanent coding standard for eBalangay. It is subordinate to [00-VISION.md](00-VISION.md) through [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md) for *why* and *what*, and it is the concrete, stack-specific extension of [05-CLAUDE.md](05-CLAUDE.md)'s engineering discipline and [09-SECURITY.md](09-SECURITY.md)'s security controls into TypeScript, Next.js, NestJS, Prisma, and PostgreSQL specifics. This document does not define testing strategy in depth — [11-TESTING.md](11-TESTING.md) is the sole authority on how code is verified. Every pull request, feature, bug fix, and refactor — human- or AI-authored — must follow this document.
>
> This document contains **no implementation code, no reusable snippets, and no project files** — only standards, rationale, and the tables an engineer or AI coding agent needs to write consistent, production-ready code without guessing.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Engineering Philosophy](#engineering-philosophy)
3. [Software Engineering Principles](#software-engineering-principles)
4. [Repository Standards](#repository-standards)
5. [Folder Organization](#folder-organization)
6. [Naming Standards](#naming-standards)
7. [TypeScript Standards](#typescript-standards)
8. [React Standards](#react-standards)
9. [Next.js Standards](#nextjs-standards)
10. [React Native & Expo Standards](#react-native--expo-standards)
11. [Shared Package Standards](#shared-package-standards)
12. [NestJS Standards](#nestjs-standards)
13. [Prisma Standards](#prisma-standards)
14. [API Coding Standards](#api-coding-standards)
15. [Database Standards](#database-standards)
16. [Error Handling Standards](#error-handling-standards)
17. [Logging Standards](#logging-standards)
18. [Security Standards](#security-standards)
19. [Performance Standards](#performance-standards)
20. [Accessibility Standards](#accessibility-standards)
21. [Documentation Standards](#documentation-standards)
22. [Git Standards](#git-standards)
23. [Code Review Checklist](#code-review-checklist)
24. [Refactoring Guidelines](#refactoring-guidelines)
25. [Anti-Patterns](#anti-patterns)
26. [Definition of Ready](#definition-of-ready)
27. [Definition of Done](#definition-of-done)
28. [Quality Gates](#quality-gates)
29. [Continuous Improvement](#continuous-improvement)

---

## Executive Summary

eBalangay's stack — Next.js/React/TypeScript on the frontend, NestJS/TypeScript on the backend, PostgreSQL via Prisma, Redis/BullMQ for caching and queues, Docker/GitHub Actions for delivery — is a set of tools chosen to serve the architecture in [02-ARCHITECTURE.md](02-ARCHITECTURE.md), never the reverse. This document is where that architecture, [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md)'s domain logic, [09-SECURITY.md](09-SECURITY.md)'s controls, and [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md)'s UI standards all become concrete, checkable rules for how code is actually written in this stack. Nothing here is arbitrary style preference — every rule ties back to a reason stated in an approved document or to a WHY explained inline.

## Engineering Philosophy

Code is read far more often than it is written, and in this project it is read by both humans and AI coding agents with no memory of the conversation that produced it — per [05-CLAUDE.md § Engineering Philosophy](05-CLAUDE.md#engineering-philosophy). Every standard below optimizes for that reader: predictable structure, explicit naming, and a strong preference for the boring, obvious implementation of a documented rule over a clever one.

## Software Engineering Principles

| Principle | Application at eBalangay |
|---|---|
| SOLID | Applied within a NestJS module/Domain layer; a Single Responsibility violation across Bounded Context boundaries is an architecture problem, not a class-design one — see [02-ARCHITECTURE.md § Modular Monolith Structure](02-ARCHITECTURE.md#modular-monolith-structure) |
| DRY | Applies within one module; duplication across two Bounded Contexts is often correct — see [05-CLAUDE.md § Core Development Principles](05-CLAUDE.md#core-development-principles) |
| KISS | The implementation a new engineer or a fresh Claude Code session understands in one read is correct, even if a more "elegant" alternative exists |
| YAGNI | No abstraction, config option, or generic parameter is added for a feature that is Should-Have, Could-Have, or Won't-Have in the current phase per [01-PRODUCT.md § Product Features](01-PRODUCT.md#product-features) |
| Clean Code | Names, functions, and files say what they do without needing a comment to explain it — comments explain WHY only, never WHAT |
| Clean Architecture | Controller → Application Service → Domain → Infrastructure layering is never inverted; Domain code never imports from Infrastructure |
| Domain-Driven Design | Every Entity, Value Object, and Domain Event traces to a rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) |
| Composition over Inheritance | Domain/Application Services are composed from small, named collaborators; deep class hierarchies are avoided |
| Explicit over Implicit | State names, Rule IDs, and error codes are written literally (`PaymentPending`, `ORD-002`) — never inferred from position or a bare boolean flag |
| Convention over Configuration | Followed only where [02-ARCHITECTURE.md](02-ARCHITECTURE.md)/[03-DATABASE.md](03-DATABASE.md) already fix the convention (schema-per-context, UUIDv7, kebab-case URIs) — never invented per feature |

---

## Repository Standards

> **v2.0 update:** eBalangay is now designed as a multi-platform ecosystem — Web, Mobile (Android/iOS), and future Desktop/Partner/Public API clients — from a single monorepo and a single backend, per [02-ARCHITECTURE.md § Monorepo Architecture](02-ARCHITECTURE.md#monorepo-architecture). The repository structure below supersedes the single-app-per-surface tree in the previous revision of this document.

eBalangay is organized as a monorepo so the Modular Monolith's Bounded Contexts, every client surface (Web, Mobile, and future Desktop), and cross-cutting tooling stay versioned and reviewed together, per [02-ARCHITECTURE.md § Repository Navigation Rules (via 05-CLAUDE.md)](05-CLAUDE.md#repository-navigation-rules).

```
eBalangay/
├── apps/
│   ├── web/            # Next.js — Consumer, Merchant Dashboard, and Admin Console surfaces
│   ├── api/             # NestJS backend — the Modular Monolith
│   ├── mobile/           # Expo/React Native — Consumer and Rider mobile experiences
│   └── future/           # Not yet extracted; tracked here as planned dedicated apps
│       ├── admin/        # Admin Console, split out once its team/complexity justifies it
│       ├── rider/        # Rider experience, split out of mobile/ once it justifies its own app
│       ├── merchant/     # Merchant Dashboard, split out of web/ once it justifies its own app
│       ├── warehouse/
│       ├── supplier/
│       └── desktop/      # Electron/Tauri-class future desktop client
├── packages/
│   ├── api-client/       # Typed client for every 04-API.md endpoint — the only sanctioned way any app calls the API
│   ├── auth/             # Shared authentication/session logic (token storage abstraction per platform)
│   ├── config/           # Shared, environment-scoped configuration access
│   ├── constants/        # Shared literal constants (Rule IDs, enum values) matching 13-BUSINESS-RULES.md exactly
│   ├── design-system/    # Design tokens and cross-platform component contracts per 12-DESIGN-SYSTEM.md
│   ├── hooks/            # Shared, platform-agnostic React/React Native hooks
│   ├── types/            # Shared TypeScript types mirroring 03-DATABASE.md Domain Models and 04-API.md contracts
│   ├── ui/                # Shared, platform-adapted UI components implementing design-system contracts
│   ├── utils/             # Shared, framework-agnostic utility functions
│   └── validation/         # Shared Zod schemas — the single source of truth for both client and server validation
├── infrastructure/        # Deployment, container, and environment configuration (see 10-DEPLOYMENT.md)
├── docs/                  # 00-VISION.md through this document, plus EDR-REPORT.md
└── scripts/               # One-off/repeatable operational scripts
```

| Directory | Rule |
|---|---|
| `apps/` | Contains only application-shell code (routing, composition, platform-specific entry points); business logic, validation, types, and API access are imported from `packages/`, never duplicated per app or per platform |
| `apps/future/` | Placeholder for planned app extractions — a directory existing here is a roadmap marker, not yet a deployable; promoting one out of `future/` is an architecture decision (see [Architecture Decision: App Extraction](#architecture-decision-app-extraction-from-web-and-mobile)), not a routine change |
| `packages/` | Each package boundary is either a genuinely cross-cutting technical concern (the ten packages listed above) or mirrors a Bounded Context — never an arbitrary grouping. Every package must be consumable by Web, Mobile, and future Desktop without platform-specific forks |
| `infrastructure/` | Never contains business logic; changes here are Architecture-level decisions per [10-DEPLOYMENT.md](10-DEPLOYMENT.md) |
| `docs/` | Read-first; changes here follow [05-CLAUDE.md § Documentation Standards](05-CLAUDE.md#documentation-standards) |
| `scripts/` | Scripts touching Production data follow the same [Security Standards](#security-standards) as application code |

### Architecture Decision: Monorepo over Polyrepo

| Aspect | Detail |
|---|---|
| WHY | The Modular Monolith (per [02-ARCHITECTURE.md](02-ARCHITECTURE.md)) now serves three concurrent client platforms (Web, Mobile, future Desktop); a single Business Rule or type change must reach all three atomically |
| Benefits | One version of truth for shared types, validation, and design tokens across every platform; a single PR can update a Business Rule and every consumer of it — Web, Mobile, and future Desktop — together |
| Trade-offs | Requires disciplined package boundaries to avoid the monorepo becoming a monolith of a different kind; mobile build tooling (Expo/native toolchains) adds CI complexity a web-only monorepo wouldn't have |
| Future Evolution | If a Bounded Context is later extracted into an independent service per [02-ARCHITECTURE.md § Future Evolution](02-ARCHITECTURE.md#future-evolution), its `packages/domain-<context>` boundary is already the extraction seam; the same is true for any `apps/future/*` client being promoted to a standalone deployable |

### Architecture Decision: App Extraction from Web and Mobile

| Aspect | Detail |
|---|---|
| WHY | Admin, Rider, Merchant, Warehouse, and Supplier surfaces currently live inside `apps/web` or `apps/mobile` at launch scale; each may eventually need its own release cadence, team ownership, or platform-specific capability that the shared app can't accommodate without compromise |
| Benefits | Each surface can be extracted independently, exactly when its own complexity justifies it — never all at once, never speculatively |
| Trade-offs | Until extracted, a change to (e.g.) the Rider experience ships on the same release cadence as the rest of Mobile |
| Future Evolution | Extraction is a routing/build-configuration change, not a rewrite, because every surface already only imports from `packages/` — the same discipline that makes backend service extraction possible (per [02-ARCHITECTURE.md § Future Evolution](02-ARCHITECTURE.md#future-evolution)) applies symmetrically to the frontend |

---

## Folder Organization

- **Feature-based organization:** within `apps/api`, folders are organized by Bounded Context (per [02-ARCHITECTURE.md § Bounded Contexts](02-ARCHITECTURE.md#bounded-contexts)) — `orders/`, `payments/`, `inventory/` — never by technical layer at the top level (no top-level `controllers/`, `services/` folders spanning contexts).
- **Module ownership:** each Bounded Context folder owns its Presentation, Application, Domain, and Infrastructure sub-layers internally, per [02-ARCHITECTURE.md § Backend Architecture](02-ARCHITECTURE.md#backend-architecture).
- **Shared libraries:** cross-cutting, non-domain code (logging, configuration, validation helpers) lives in `packages/shared-kernel`, never duplicated per module.
- **Internal packages:** any code imported by more than one app or more than one Bounded Context is promoted to a named internal package, not copy-pasted.

| Layer | Location |
|---|---|
| Presentation (Controllers) | `<context>/presentation/` |
| Application Services | `<context>/application/` |
| Domain (Entities, Value Objects, Domain Services, Domain Events) | `<context>/domain/` |
| Infrastructure (Repositories, external adapters) | `<context>/infrastructure/` |

---

## Naming Standards

| Category | Convention | Example |
|---|---|---|
| Files | kebab-case, matching the primary export | `order-approval.service.ts` |
| Folders | kebab-case, matching the Bounded Context or feature name from [15-GLOSSARY.md](15-GLOSSARY.md) | `orders/`, `merchant-approval/` |
| Variables | camelCase, descriptive, no abbreviations | `orderTotal`, not `ordTot` |
| Constants | SCREAMING_SNAKE_CASE for true constants; camelCase for configuration values | `MAX_REDELIVERY_ATTEMPTS` |
| Functions | camelCase, verb-first | `reserveStock()`, `approveMerchant()` |
| Methods | camelCase, verb-first, scoped to their class's responsibility | `order.cancel()` |
| Classes | PascalCase, noun matching a [15-GLOSSARY.md](15-GLOSSARY.md) term where applicable | `Order`, `MerchantApprovalService` |
| Interfaces | PascalCase, no `I` prefix (TypeScript convention; the type system already distinguishes interfaces) | `OrderRepository`, not `IOrderRepository` |
| Types | PascalCase | `OrderStatus`, `PaymentMethod` |
| Enums | PascalCase name, PascalCase or camelCase values matching the state machine's exact wording in [13-BUSINESS-RULES.md § State Machines](13-BUSINESS-RULES.md#state-machines) | `OrderStatus.PaymentPending` |
| React Components | PascalCase, matching [12-DESIGN-SYSTEM.md § Component Library](12-DESIGN-SYSTEM.md#component-library) naming exactly | `ProductCard`, `DeliveryQueue` |
| Hooks | camelCase, `use` prefix | `useOrderStatus()` |
| DTOs | PascalCase, `Dto` suffix, verb-based for request DTOs | `CreateOrderDto`, `OrderResponseDto` |
| Prisma Models | PascalCase singular, matching [03-DATABASE.md § Domain Models](03-DATABASE.md#domain-models) entity names exactly | `Order`, `Merchant` |
| Database Tables | snake_case plural, per [03-DATABASE.md § Naming Conventions](03-DATABASE.md#naming-conventions) | `orders`, `order_items` |
| API Routes | kebab-case, resource-plural, per [04-API.md § API Naming Standards](04-API.md#api-naming-standards) | `/v1/purchase-orders` |
| Events | `Context.EntityPastTenseVerb`, per [02-ARCHITECTURE.md § Event-Driven Architecture](02-ARCHITECTURE.md#event-driven-architecture) | `Orders.OrderConfirmed` |
| Queues | kebab-case, verb-based, describing the job | `pos-sync-processing`, `notification-dispatch` |
| Environment Variables | SCREAMING_SNAKE_CASE, prefixed by concern | `DATABASE_URL`, `PAYMONGO_SECRET_KEY` |
| Git Branches | `<type>/<short-description>` per [05-CLAUDE.md § Git Standards](05-CLAUDE.md#git-standards) | `feature/store-approval-flow` |

> **Callout:** Every name above must also pass [15-GLOSSARY.md § Official Naming Rules](15-GLOSSARY.md#official-naming-rules) and never use a [Deprecated Name](15-GLOSSARY.md#terms-that-should-never-be-used) — a variable named `vendor` or a component named `ShopCard` is a naming defect, not a style nitpick.

---

## TypeScript Standards

| Aspect | Standard |
|---|---|
| Strict Mode | Enabled platform-wide, in every app and package, with no local opt-outs |
| Type Safety | `any` is prohibited except at a documented, narrow boundary (e.g., an untyped third-party payload before validation); `unknown` plus a validated narrowing is preferred |
| Interfaces vs. Types | `interface` for object shapes meant to be extended/implemented (Repositories, Services); `type` for unions, intersections, and utility compositions (e.g., `OrderStatus`) |
| Enums | TypeScript `enum` (or a const union of literals) mirrors a [13-BUSINESS-RULES.md § State Machine](13-BUSINESS-RULES.md#state-machines) exactly — no partial or renamed state sets |
| Generics | Used for genuinely reusable Infrastructure (a generic Repository base), never to make Domain logic "flexible" in a way that obscures the specific business rule it implements |
| Utility Types | Built-in utility types (`Partial`, `Pick`, `Omit`) are preferred over hand-rolled equivalents |
| Null Handling | `null`/`undefined` are modeled explicitly in types; a value that can be absent is never silently assumed present — no non-null assertions (`!`) outside a justified, commented exception |
| Error Types | Domain errors are typed, named classes (e.g., `OrderCancellationWindowClosedError`), never generic `Error` with a string message alone, per [Error Handling Standards](#error-handling-standards) |

---

## React Standards

| Aspect | Standard |
|---|---|
| Component Structure | One component per file, matching [12-DESIGN-SYSTEM.md § Component Library](12-DESIGN-SYSTEM.md#component-library) naming and responsibility exactly |
| Server Components | Default choice for data-heavy, read-mostly views (catalog browse, reports), per [02-ARCHITECTURE.md § Frontend Architecture](02-ARCHITECTURE.md#frontend-architecture) |
| Client Components | Used only where interactivity requires it (forms, POS, checkout); marked explicitly, never assumed |
| Composition | Small, focused components composed together; a component handling more than one [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md) concern is a sign it should split |
| Props | Explicitly typed, minimal, and named to match the domain concept they represent (`orderStatus`, not `status1`) |
| State | Local UI state stays local; server state (Orders, Products) is managed through the shared data-fetching layer (TanStack Query), never duplicated into component state |
| Hooks | Custom hooks encapsulate reusable stateful logic; hooks never bypass the Application/API layer to reach Infrastructure directly |
| Memoization | Applied only where a measured performance problem justifies it — not by default, per [Anti-Patterns § Premature Optimization](#anti-patterns) |
| Performance | Every component respects the Performance tier in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes) for its surface |
| Accessibility | Every component satisfies [12-DESIGN-SYSTEM.md § Accessibility](12-DESIGN-SYSTEM.md#accessibility) before it is considered complete |

## Next.js Standards

| Aspect | Standard |
|---|---|
| App Router | The sole routing paradigm; no legacy Pages Router usage |
| Server Actions | Used for form submissions and mutations where they simplify the Client/Server boundary without bypassing [04-API.md](04-API.md)'s contract for cross-app consistency |
| Layouts | Shared layouts per app (Consumer, Merchant Dashboard, Admin Console) reflect the Navigation patterns in [12-DESIGN-SYSTEM.md § Navigation](12-DESIGN-SYSTEM.md#navigation) |
| Loading States | Every route segment that fetches data defines a loading state per [12-DESIGN-SYSTEM.md § Component Library — Skeleton Loaders](12-DESIGN-SYSTEM.md#component-library) |
| Error Boundaries | Every route segment defines an error boundary mapping to [04-API.md § Error Handling Standards](04-API.md#error-handling-standards) categories, never a raw stack trace |
| Metadata | Set per route for SEO/sharing where the route is public-facing (Consumer Marketplace) |
| Caching | Follows [02-ARCHITECTURE.md § Caching Strategy](02-ARCHITECTURE.md#caching-strategy) — Order/Payment-critical data is never served from a stale cache |
| Routing | URL structure mirrors the resource naming in [04-API.md § API Naming Standards](04-API.md#api-naming-standards) where a 1:1 relationship exists, for predictability |

## React Native & Expo Standards

> **New in v2.0.** eBalangay's Mobile app is built with React Native and Expo, sharing every business-logic, validation, and type package with Web — it is not a separately-designed application, only a separately-rendered client.

| Aspect | Standard |
|---|---|
| Expo Router | The sole routing paradigm for `apps/mobile`, mirroring the App Router philosophy in [Next.js Standards](#nextjs-standards) so navigation structure is conceptually consistent across Web and Mobile |
| Component Reuse | UI is built from `packages/ui` and `packages/design-system` wherever a component's logic and structure are platform-agnostic; a component is written natively in `apps/mobile` only where a genuine platform capability (camera, location, secure storage) requires it |
| Native Modules | Accessed only through a thin, named wrapper in `apps/mobile` — Expo Camera, Expo Location, Expo Notifications, and Expo Secure Store are never called directly from shared `packages/` code, since shared packages must remain platform-agnostic |
| State Management | Server state uses the same TanStack Query patterns as Web, via `packages/api-client`; there is no separate mobile-only data-fetching layer |
| Forms & Validation | React Hook Form + Zod, using the exact same schemas from `packages/validation` that Web and the backend use — a validation rule is never redefined per platform |
| Offline Storage | Local, on-device persistence for queued POS/Order actions follows [02-ARCHITECTURE.md § Offline Mobile Strategy](02-ARCHITECTURE.md#offline-mobile-strategy); encrypted at rest per [09-SECURITY.md § Offline Data Encryption (Mobile)](09-SECURITY.md#offline-pos-security) |
| Push Notifications | Registered and handled via Expo Notifications, dispatched through the same Notifications Bounded Context and event contracts as Web push, per [02-ARCHITECTURE.md § Bounded Contexts — Notifications](02-ARCHITECTURE.md#bounded-contexts) |
| OTA Updates | JavaScript-only changes are shipped via Expo's over-the-air update mechanism for fast iteration; changes touching a native module or permission require a full app-store release, per [15-GLOSSARY.md § OTA Updates](15-GLOSSARY.md) |
| Mobile Performance | Screens are profiled against a defined frame-budget on a representative low-to-mid-range Android device (the realistic device class for [01-PRODUCT.md § Customer Segments](01-PRODUCT.md#customer-segments)), not only on the developer's own device |
| Mobile Accessibility | Every component satisfies the platform-adapted accessibility rules in [12-DESIGN-SYSTEM.md § Accessibility](12-DESIGN-SYSTEM.md#accessibility), including native screen-reader (TalkBack/VoiceOver) labeling, not just web ARIA equivalents |

### Architecture Decision: React Native + Expo over Native (Swift/Kotlin) or a Web-Wrapped Shell

| Aspect | Detail |
|---|---|
| WHY | A small team (per [01-PRODUCT.md § Product Constraints](01-PRODUCT.md#product-constraints)) cannot sustain two fully separate native codebases; a plain web-wrapped shell (e.g., a WebView-only app) cannot satisfy real native capability needs — Camera, Location, Secure Store, and reliable Push Notifications — that the Rider and Merchant personas genuinely require |
| Benefits | One TypeScript codebase shares logic, types, and validation with Web via `packages/`; Expo's managed workflow removes most native build/tooling burden from the small team; OTA updates let most fixes ship without an app-store review cycle |
| Trade-offs | Some native capabilities still require a full native build and store review; Expo's managed workflow constrains certain deep native customizations until/unless the project ejects to bare React Native |
| Future Evolution | If a specific native capability outgrows Expo's managed workflow, the affected surface can move to Expo's bare workflow without discarding the shared `packages/` investment |

## Shared Package Standards

> **New in v2.0.** These standards apply to every package under `packages/` and are what make cross-platform reuse real rather than aspirational.

| Package | Standard |
|---|---|
| `api-client` | The **only** sanctioned way any app calls the backend — no app fetches an endpoint directly; every call goes through a typed method here matching [04-API.md § Module APIs](04-API.md#module-apis) exactly |
| `auth` | Encapsulates token storage behind a platform-agnostic interface; Web implements it via secure HTTP-only storage, Mobile via Expo Secure Store — callers never know which |
| `config` | Environment-scoped configuration access, never hardcoded per app |
| `constants` | Literal values (Rule IDs, enum values) matching [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) exactly — defined once, imported everywhere |
| `design-system` | Design tokens and component contracts per [12-DESIGN-SYSTEM.md § Design Tokens](12-DESIGN-SYSTEM.md#design-tokens); platform-specific rendering lives in `ui`, not here |
| `hooks` | Platform-agnostic React/React Native hooks; a hook that depends on a web-only or native-only API does not belong here — it belongs in the consuming app |
| `types` | TypeScript types mirroring [03-DATABASE.md § Domain Models](03-DATABASE.md#domain-models) and [04-API.md](04-API.md) contracts — the single source of truth every app and the backend agree on |
| `ui` | Platform-adapted components implementing `design-system` contracts — a `Button` here renders correctly on Web and Mobile from the same semantic props |
| `utils` | Framework-agnostic utility functions with no platform-specific or business-rule-specific logic |
| `validation` | Zod schemas shared by client-side form validation and server-side request validation — a validation rule is defined exactly once |

> **Callout — Why Business Logic Never Lives in an App:** No `apps/*` directory contains business logic, validation, or API-calling code beyond thin composition — every one of those concerns is imported from `packages/`. This is what satisfies the Engineering Rule "avoid platform-specific business logic" without exception: there is no place in the repository structure where such logic could even be written without violating [14-CODING-STANDARDS.md § Code Review Checklist](#code-review-checklist).

## NestJS Standards

| Aspect | Standard |
|---|---|
| Modules | One NestJS module per Bounded Context, matching [02-ARCHITECTURE.md § Bounded Contexts](02-ARCHITECTURE.md#bounded-contexts) exactly |
| Controllers | Thin — validate input shape, delegate to an Application Service, map the result; no business logic in a Controller |
| Services | Application Services orchestrate use cases; Domain Services hold business logic; the two are never merged into one class |
| Repositories | The only sanctioned way a module persists/retrieves its Aggregates, per [02-ARCHITECTURE.md § Domain-Driven Design](02-ARCHITECTURE.md#domain-driven-design) — no direct Prisma client usage from Domain or Application code |
| Dependency Injection | Used throughout; concrete Infrastructure implementations are injected behind interfaces defined by Domain/Application |
| Guards | Enforce Authentication/Authorization per [09-SECURITY.md § Authorization Strategy](09-SECURITY.md#authorization-strategy) at the Controller boundary |
| Pipes | Enforce schema validation per [04-API.md § Request Standards](04-API.md#request-standards) before a request reaches a Controller method body |
| Interceptors | Used for cross-cutting concerns (correlation ID propagation, response shaping) — never for business logic |
| Filters | Map typed Domain/Application errors to the standard API error shape per [04-API.md § Error Handling Standards](04-API.md#error-handling-standards) |
| Configuration | Centralized, environment-scoped, validated at startup — a missing required environment variable fails fast, never silently defaults |

## Prisma Standards

| Aspect | Standard |
|---|---|
| Naming | Prisma models and fields match [03-DATABASE.md § Naming Conventions](03-DATABASE.md#naming-conventions) exactly; no divergence between the Prisma schema and the documented data model |
| Relationships | Modeled only within a schema/Bounded Context boundary per [03-DATABASE.md § Database Design Principles](03-DATABASE.md#database-design-principles) — no Prisma relation crosses a schema boundary |
| Transactions | Used wherever an operation must satisfy an invariant across multiple tables atomically (e.g., Stock reservation + Order creation per INV-001/ORD-001) |
| Indexes | Added only against a documented access pattern in [03-DATABASE.md § Indexing Strategy](03-DATABASE.md#indexing-strategy) — never speculative |
| Migrations | Additive-first, per [03-DATABASE.md § Migration Strategy](03-DATABASE.md#migration-strategy); a destructive migration requires the prior application code to be fully migrated away first |
| Soft Deletes | Implemented via a status/lifecycle field matching the entity's state machine, never a boolean `isDeleted` flag divorced from the documented lifecycle, per [03-DATABASE.md § Soft Delete Strategy](03-DATABASE.md#soft-delete-strategy) |

---

## API Coding Standards

- **REST:** resource-oriented, matching [04-API.md § REST Design Standards](04-API.md#rest-design-standards) exactly — no RPC-style action endpoints outside the documented exceptions.
- **Validation:** every request is schema-validated before reaching an Application Service; validation errors return the standard shape per [04-API.md § Error Handling Standards](04-API.md#error-handling-standards).
- **Error Handling:** every Business Error thrown carries a `code` traceable to a Rule ID, per [04-API.md § Error Handling Standards](04-API.md#error-handling-standards).
- **Status Codes:** used per the mapping in [04-API.md § Error Handling Standards](04-API.md#error-handling-standards) — 400 validation, 401 authentication, 403 authorization, 409/422 business/conflict, 500 internal only for genuinely unexpected failures.
- **Versioning:** every new endpoint is added under the current URI version; a breaking change requires a new version per [04-API.md § API Versioning Strategy](04-API.md#api-versioning-strategy), never a silent shape change to an existing one.

## Database Standards

- **Transactions:** any multi-table write that must satisfy a [13-BUSINESS-RULES.md § Data Integrity Rules](03-DATABASE.md#data-integrity-rules) invariant is wrapped in a database transaction; partial writes that could leave Stock, Order, or Payment state inconsistent are never permitted.
- **Performance:** queries are checked against [03-DATABASE.md § Query Optimization Guidelines](03-DATABASE.md#query-optimization-guidelines) before being added to a critical path.
- **Consistency:** Order totals, Stock reservations, and Payment amounts always reconcile per [03-DATABASE.md § Data Integrity Rules](03-DATABASE.md#data-integrity-rules) — a code change that could break this reconciliation requires explicit review.
- **Integrity:** foreign keys are enforced within a schema; cross-schema references are validated at the Application layer, per [03-DATABASE.md § Database Design Principles](03-DATABASE.md#database-design-principles).

---

## Error Handling Standards

- **Custom Errors:** every Domain-level failure is a named, typed error class (e.g., `InsufficientStockError`), never a generic `Error` or a returned error code with no type.
- **Error Messages:** state what happened and, where user-facing, what the user can do next — never expose internal implementation detail or a raw database error to a client.
- **Logging:** every thrown error is logged with its correlation ID and enough context to reproduce the failure, per [Logging Standards](#logging-standards) — without logging sensitive data.
- **Recovery:** a caught error either results in a safe, defined fallback (per [Fail Secure](09-SECURITY.md#security-principles)) or propagates as a clearly typed failure — errors are never silently swallowed.

## Logging Standards

| Aspect | Standard |
|---|---|
| Log Levels | `error` (needs attention), `warn` (unexpected but handled), `info` (significant business events), `debug` (development-only detail, never enabled in Production) |
| Structured Logging | Every log entry is structured (not a free-text string) with fields for actor, entity, Rule ID where applicable, per [02-ARCHITECTURE.md § Logging](02-ARCHITECTURE.md#logging) |
| Correlation IDs | Propagated on every request and included in every related log line, per [04-API.md § API Logging](04-API.md#api-logging) |
| Sensitive Data Rules | Passwords, payment credentials, and verification documents are never logged in any form, per [09-SECURITY.md § Logging & Monitoring](09-SECURITY.md#logging--monitoring) |

## Security Standards

Every rule in [09-SECURITY.md](09-SECURITY.md) is binding on all code in this stack. In particular for day-to-day coding:

- **Authentication/Authorization:** enforced via NestJS Guards at every Controller, never assumed from a prior request or trusted from the frontend alone, per [09-SECURITY.md § Authentication Strategy](09-SECURITY.md#authentication-strategy) and [§ Authorization Strategy](09-SECURITY.md#authorization-strategy).
- **Secrets:** read only from environment configuration; never hardcoded, never logged, never committed, per [09-SECURITY.md § Secrets Management](09-SECURITY.md#secrets-management).
- **Validation:** server-side and schema-based on every input, per [09-SECURITY.md § Input Validation](09-SECURITY.md#input-validation).
- **Sanitization:** applied to any user-supplied content before storage and before render, per [09-SECURITY.md § OWASP Top 10 Mitigations](09-SECURITY.md#owasp-top-10-mitigations).
- **Encryption:** sensitive fields use the encryption approach defined in [09-SECURITY.md § Encryption Strategy](09-SECURITY.md#encryption-strategy) — never a locally invented scheme.

## Performance Standards

- **Queries:** checked against [03-DATABASE.md § Indexing Strategy](03-DATABASE.md#indexing-strategy); no unindexed query on a critical path.
- **Caching:** used per [02-ARCHITECTURE.md § Caching Strategy](02-ARCHITECTURE.md#caching-strategy) — cache is always reconstructable from PostgreSQL, never the sole source of truth.
- **Rendering:** Server Components by default; Client Components scoped narrowly, per [React Standards](#react-standards).
- **Bundle Size:** new dependencies are justified against the mobile-first, modest-device target in [00-VISION.md § Guiding Principles](00-VISION.md#guiding-principles) before being added.
- **Lazy Loading:** applied to non-critical, below-the-fold content and rarely-used Admin/Reporting views.
- **Pagination:** cursor-based, per [04-API.md § Pagination Strategy](04-API.md#pagination-strategy) — no unbounded collection endpoint.

## Accessibility Standards

Every frontend change satisfies [12-DESIGN-SYSTEM.md § Accessibility](12-DESIGN-SYSTEM.md#accessibility) and its Checklist before being considered complete:

- WCAG 2.2 AA contrast and semantics.
- Full keyboard navigation on desktop surfaces (Merchant Dashboard, Admin Console).
- Correct ARIA roles/labels where semantic HTML alone is insufficient.
- Visible, predictable focus management on every new interactive element.

## Documentation Standards

- **Code Comments:** minimal by default; a comment is written only when it captures a WHY that isn't obvious from the code itself (a hidden constraint, a Rule ID reference, a workaround for a specific known issue) — never a restatement of WHAT the code does, per [05-CLAUDE.md § Claude's Responsibilities](05-CLAUDE.md#claudes-responsibilities).
- **README:** each app/package has a short README stating its purpose and how it maps to a Bounded Context or Design System concern — not a duplicate of this document's content.
- **Architecture Notes:** significant local deviations or clarifications are recorded as an ADR (see below), not as a comment buried in code.
- **ADRs:** any decision meeting the bar in [02-ARCHITECTURE.md](02-ARCHITECTURE.md)'s WHY/Benefits/Trade-offs/Alternatives/Future-Impact format is recorded as a short, dated Architecture Decision Record in `docs/`, cross-referenced from the code it affects.
- **API Documentation:** generated OpenAPI/Swagger output must never diverge from [04-API.md](04-API.md) — if it does, `04-API.md` is corrected, not silently overridden by the generated spec.

---

## Git Standards

| Aspect | Standard |
|---|---|
| Branch Naming | `<type>/<short-description>`, `type` ∈ {`feature`, `fix`, `refactor`, `docs`, `chore`} |
| Commit Messages | Conventional Commits format (`type(scope): description`), imperative mood, citing the Rule ID/module where applicable |
| Conventional Commits | `feat`, `fix`, `refactor`, `docs`, `chore`, `test`, `perf` — chosen to match the actual nature of the change, not defaulted to `feat` |
| Pull Requests | Description names the Rule ID(s)/Bounded Context(s) affected and what was deliberately left out of scope, per [05-CLAUDE.md § Pull Request Checklist](05-CLAUDE.md#engineering-checklists) |
| Merge Strategy | Squash-merge feature branches into mainline with a single well-described commit; no force-push to shared branches |
| Release Tags | Semantic versioning (`MAJOR.MINOR.PATCH`); a `MAJOR` bump corresponds to an API version bump per [04-API.md § API Versioning Strategy](04-API.md#api-versioning-strategy) |

---

## Code Review Checklist

- [ ] **Architecture:** respects Bounded Context boundaries and Clean Architecture layering (per [02-ARCHITECTURE.md](02-ARCHITECTURE.md))
- [ ] **Business Rules:** every new/changed behavior traces to a Rule ID in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md)
- [ ] **Performance:** critical-path changes checked against [Performance Standards](#performance-standards)
- [ ] **Security:** [Security Standards](#security-standards) satisfied; no secret or unvalidated input introduced
- [ ] **Testing:** satisfies [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done), including business-rule behavior and Decision Table/Edge Case coverage
- [ ] **Accessibility:** [Accessibility Standards](#accessibility-standards) satisfied for any UI change
- [ ] **Documentation:** Glossary/Business Rules/ADR updated if the change affects them

---

## Refactoring Guidelines

- **When to Refactor:** when the code you must touch to complete a task is genuinely hard to change safely, or when a real Code Smell (below) blocks the task at hand.
- **When NOT to Refactor:** as a side effect of an unrelated bug fix or feature; "while I'm in here" refactors are their own separate, reviewed change.
- **Code Smells:** long functions doing more than one job, a class reaching into another Bounded Context's internals, repeated business-rule logic within one module, deeply nested conditionals hiding the actual decision being made.
- **Technical Debt:** tracked explicitly (not left as an unspoken "we'll get to it") — a shortcut taken under deadline pressure is recorded with the reason and the condition under which it should be revisited, consistent with [05-CLAUDE.md § Technical Debt Assessment](EDR-REPORT.md#5-technical-debt-assessment) philosophy of narrow, identifiable debt over diffuse debt.

## Anti-Patterns

| Anti-Pattern | Why It's Rejected |
|---|---|
| God Objects | A class/module spanning multiple Bounded Contexts violates [02-ARCHITECTURE.md § Modular Monolith Structure](02-ARCHITECTURE.md#modular-monolith-structure) |
| Massive Components | A React component handling more than one [12-DESIGN-SYSTEM.md § Component Library](12-DESIGN-SYSTEM.md#component-library) concern should be split by responsibility |
| Deep Nesting | Obscures the actual business decision being made; extract named steps instead |
| Circular Dependencies | Never permitted between Bounded Contexts or packages — evidence a boundary was drawn incorrectly |
| Duplicate Logic | Rejected within a single module (violates DRY); acceptable and sometimes preferred across Bounded Contexts, per [Software Engineering Principles](#software-engineering-principles) |
| Magic Strings | Any string with business meaning (a status, a Role name) is a named constant/enum matching [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) exactly, never typed inline repeatedly |
| Magic Numbers | Any numeric threshold (low-stock level, cancellation window) is named and traceable to a rule, never hardcoded inline |
| Premature Optimization | Optimizing a path [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes) doesn't identify as critical, at the cost of clarity |

---

## Definition of Ready

A coding task is Ready when:
- [ ] It cites the Rule ID(s) or Glossary term(s) it implements
- [ ] The affected Bounded Context(s) are identified
- [ ] Acceptance criteria are traceable to a document, not just conversational description
- [ ] Any ambiguity has been resolved or explicitly deferred with a stated reason, per [05-CLAUDE.md § Definition of Ready](05-CLAUDE.md#definition-of-ready)

## Definition of Done

A coding task is Done when:
- [ ] All applicable standards in this document are satisfied
- [ ] [Code Review Checklist](#code-review-checklist) passes
- [ ] Satisfies [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done) — tests cover the business rule, including its Exception Flow and any relevant Decision Table/Edge Case
- [ ] Documentation ([15-GLOSSARY.md](15-GLOSSARY.md), [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), or an ADR) is updated if the task changed what any of them describe
- [ ] No new secret, deprecated term, or Bounded Context boundary violation is present

## Quality Gates

| Gate | Enforced By |
|---|---|
| Lint | Automated, on every commit/PR |
| Formatting | Automated, no manual formatting debates in review |
| Type Safety | TypeScript strict mode compilation with zero errors |
| Testing | CI test suite must pass; no merge on red |
| Coverage | Business-rule coverage is reviewed qualitatively (does every Rule ID have a test), not chased as a raw percentage target |
| Security | Dependency/secret/SAST scans per [09-SECURITY.md § Vulnerability Management](09-SECURITY.md#vulnerability-management) pass with no unresolved critical/high findings |
| Performance | Critical-path changes are checked against [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes) before merge |
| Documentation | [Documentation Standards](#documentation-standards) satisfied before merge, not deferred to "a follow-up PR" |

---

## Continuous Improvement

This document evolves the same way every other approved eBalangay document does: additively, deliberately, and only through the same reasoning discipline that produced it — a new standard is proposed with its WHY, adopted, and only then enforced, never inserted silently because it was convenient for one PR. As the team, the stack's usage, and the platform's scale grow through [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy), this document should be revisited whenever a recurring code-review disagreement or a new class of bug reveals a gap — closing that gap here, in the same way the [Engineering Design Review](EDR-REPORT.md) closed gaps in the documents this standard implements.
