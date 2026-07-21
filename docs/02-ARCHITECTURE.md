# 02-ARCHITECTURE.md

**eBalangay — Master Architecture Document**

> This is the permanent technical blueprint for eBalangay. It is subordinate to [00-VISION.md](00-VISION.md), [01-PRODUCT.md](01-PRODUCT.md), and [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), and uses terminology exactly as defined in [15-GLOSSARY.md](15-GLOSSARY.md). Where an implementation choice conflicts with this document, this document takes precedence and the implementation must change.
>
> This document contains no application code, no SQL, no database schemas, and no detailed API contracts. Those live in `DATABASE.md` and `API.md` and must be derivable from, and consistent with, what is decided here.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Architecture Philosophy](#architecture-philosophy)
3. [Engineering Principles](#engineering-principles)
4. [Architectural Goals](#architectural-goals)
5. [Quality Attributes](#quality-attributes)
6. [System Context](#system-context)
7. [Container Diagram](#container-diagram)
8. [Component Diagram](#component-diagram)
9. [Bounded Contexts](#bounded-contexts)
10. [Modular Monolith Structure](#modular-monolith-structure)
11. [Frontend Architecture](#frontend-architecture)
12. [Monorepo Architecture](#monorepo-architecture)
13. [Shared Package Architecture](#shared-package-architecture)
14. [Mobile Architecture](#mobile-architecture)
15. [API Consumers](#api-consumers)
16. [Offline Mobile Strategy](#offline-mobile-strategy)
17. [Backend Architecture](#backend-architecture)
18. [Domain-Driven Design](#domain-driven-design)
19. [Event-Driven Architecture](#event-driven-architecture)
20. [Authentication Architecture](#authentication-architecture)
21. [Authorization Architecture](#authorization-architecture)
22. [Offline-First Strategy](#offline-first-strategy)
23. [POS Architecture](#pos-architecture)
24. [Integration Architecture](#integration-architecture)
25. [API Layer](#api-layer)
26. [Database Architecture Overview](#database-architecture-overview)
27. [Caching Strategy](#caching-strategy)
28. [Deployment Architecture](#deployment-architecture)
29. [Monitoring](#monitoring)
30. [Logging](#logging)
31. [Observability](#observability)
32. [Security Architecture Overview](#security-architecture-overview)
33. [Scalability Strategy](#scalability-strategy)
34. [Cost Optimization](#cost-optimization)
35. [Disaster Recovery](#disaster-recovery)
36. [Architecture Constraints](#architecture-constraints)
37. [Architecture Decision Principles](#architecture-decision-principles)
38. [Future Evolution](#future-evolution)

---

## Executive Summary

eBalangay is built as a **Modular Monolith**: a single deployable backend organized into strictly bounded domain modules, fronting a single, versioned, platform-independent API — per [API Consumers](#api-consumers), that API is now consumed by a **Web application, a Mobile application (Android/iOS), and, in the future, a Desktop application and Partner/Public API clients**, all sharing one set of business logic, types, and validation through the **Shared Package Architecture** in a single monorepo. This gives a small early team the operational simplicity of one backend and one business-logic layer to maintain, no matter how many client platforms exist, while every module — backend or frontend — is designed as if it might one day be extracted into its own service or standalone app, because under [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy), it eventually may need to be. Every architectural choice in this document is evaluated against one question: does it let eBalangay stay reliable and affordable in Butuan City today, on whatever device a Merchant or Customer actually owns, while remaining able to scale to a national, multi-platform ecosystem without a rewrite?

## Architecture Philosophy

Architecture exists to serve the business, not to showcase engineering sophistication. Given [01-PRODUCT.md § Product Constraints](01-PRODUCT.md#product-constraints) — small team, tight budget, single-city launch — the architecture deliberately avoids premature distributed-systems complexity while refusing to close the door on it. A Modular Monolith is the specific technique chosen to hold both truths at once: one deployable, many well-bounded domains. This mirrors the product's own principle of progressive complexity (see [01-PRODUCT.md § Product Principles](01-PRODUCT.md#product-principles)).

## Engineering Principles

- **Boundaries before scale.** Domain boundaries ([Bounded Contexts](#bounded-contexts)) are enforced from day one, regardless of deployment topology.
- **Offline is a first-class requirement, not a fallback.** Every module touching Orders, Inventory, or POS must define its offline/degraded behavior explicitly (see [Offline-First Strategy](#offline-first-strategy)).
- **One team can reason about the whole system.** Architectural complexity is bounded by what the current team size can safely operate (see [01-PRODUCT.md § Product Constraints](01-PRODUCT.md#product-constraints)).
- **Every dependency is a liability.** External integrations ([Integration Architecture](#integration-architecture)) are isolated behind internal boundaries so they can be replaced without touching domain logic.
- **Business rules live in the domain, not the framework.** [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) rules are implemented in domain code, never encoded implicitly in controllers, UI, or third-party configuration.

## Architectural Goals

| Goal | Description |
|---|---|
| Correctness of business logic | The system must faithfully implement [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) without drift |
| Operability by a small team | The system must be runnable and debuggable by the size of team defined in [01-PRODUCT.md § Product Constraints](01-PRODUCT.md#product-constraints) |
| Painless regional scale-out | Expansion from Butuan to Philippines-wide must not require re-architecture (see [Scalability Strategy](#scalability-strategy)) |
| Resilience to poor connectivity | Core selling workflows must survive real Philippine connectivity conditions (see [Offline-First Strategy](#offline-first-strategy)) |
| Extraction-readiness | Any bounded context can become an independently deployed service without a domain-logic rewrite (see [Future Evolution](#future-evolution)) |

## Quality Attributes

| Attribute | Standard |
|---|---|
| Scalability | Horizontal scale-out of stateless application containers; no architectural ceiling tied to a single city |
| Availability | Core selling paths (POS, Orders) degrade gracefully rather than failing outright |
| Reliability | Business-critical state (Orders, Payments, Inventory) is never silently lost or corrupted |
| Maintainability | Bounded Context boundaries keep any single module small enough for one engineer to hold in their head |
| Security | Identity, payment, and merchant data protected to the highest applicable standard at every layer |
| Performance | Core interactions remain responsive on modest devices and constrained connections |
| Observability | Every domain module emits enough signal (logs, metrics, traces) to diagnose failure without guesswork |
| Extensibility | New modules can be added following the same pattern without touching unrelated modules |
| Offline Capability | POS and core order-taking function fully without connectivity and reconcile deterministically |
| Cost Efficiency | Infrastructure spend scales with actual usage, never pre-provisioned far ahead of need |

---

## System Context

> **v2.0 update:** eBalangay is one platform reachable through multiple client applications — Web, Mobile (Android/iOS), and future Desktop — plus future Partner and Public API consumers, all fronting the same backend. The System Context below reflects this; no new backend concept is introduced, only new consumers of the existing one, per [API Consumers](#api-consumers).

```mermaid
flowchart TB
    Customer((Customer))
    Merchant((Merchant))
    Rider((Rider))
    Admin((Administrator))
    Partner((Future Partner\n/ Public API Consumer))

    subgraph eBalangay["eBalangay Platform"]
        System[Digital Operating System for Philippine MSMEs]
    end

    PaymentProviders[Payment Gateway\nPayMongo - processes GCash and Maya as payment methods]
    NotificationServices[Notification Services\nPush / SMS / Email]
    Maps[Maps / Geolocation Service]
    Storage[Object Storage\nCloudflare R2]
    MonitoringExt[Monitoring & Error Tracking\nSentry]

    Customer -->|Browses, Orders, Pays\nvia Web or Mobile| System
    Merchant -->|Manages Store, Products, Orders\nvia Web or Mobile| System
    Rider -->|Accepts, Completes Deliveries\nvia Mobile| System
    Admin -->|Moderates, Supports, Oversees\nvia Web| System
    Partner -.->|Future: scoped API access\nsee 04-API.md Future API Evolution| System

    System -->|Processes Payments| PaymentProviders
    System -->|Sends Alerts| NotificationServices
    System -->|Resolves Addresses & Distance| Maps
    System -->|Stores Media & Files| Storage
    System -->|Reports Errors & Metrics| MonitoringExt
```

## Container Diagram

```mermaid
flowchart TB
    subgraph Clients
        Web["Web App - Next.js\n(apps/web: Consumer, Merchant Dashboard, Admin Console)"]
        Mobile["Mobile App - Expo/React Native\n(apps/mobile: Consumer, Rider)"]
        POSClient[POS / Offline POS Client\nruns within Web and Mobile]
        FutureDesktop[Future Desktop Client]
    end

    subgraph SharedPkgs["Shared Packages (packages/)"]
        ApiClient[api-client]
        Validation[validation]
        Types[types]
        DesignSys[design-system + ui]
    end

    subgraph Backend["Backend - NestJS Modular Monolith (apps/api)"]
        API[API Layer]
        Modules[Domain Modules]
    end

    DB[(PostgreSQL)]
    Cache[(Redis)]
    Queue[(BullMQ / Redis-backed Queue)]
    ObjectStorage[(Cloudflare R2)]

    Web --> ApiClient
    Mobile --> ApiClient
    FutureDesktop -.-> ApiClient
    Web --> Validation & Types & DesignSys
    Mobile --> Validation & Types & DesignSys

    ApiClient -->|HTTPS| API
    POSClient -->|HTTPS / Local Queue when Offline| API

    API --> Modules
    Modules --> DB
    Modules --> Cache
    Modules --> Queue
    Modules --> ObjectStorage

    Modules -->|External Calls| ExternalServices[Payment / Notification / Maps Providers]
```

> **Callout:** Web, Mobile, and the future Desktop client are three different *renderers* of the same shared packages — none of them re-implements business logic, validation, or API-calling code. This is the concrete mechanism behind the Engineering Rule "avoid duplicate implementations" — see [Shared Package Architecture](#shared-package-architecture).

## Component Diagram

```mermaid
flowchart TB
    subgraph BackendApp["Backend Application"]
        subgraph Identity["Identity Module"]
            IdentityAPI[Controllers]
            IdentityApp[Application Services]
            IdentityDomain[Domain Layer]
        end
        subgraph Orders["Orders Module"]
            OrdersAPI[Controllers]
            OrdersApp[Application Services]
            OrdersDomain[Domain Layer]
        end
        subgraph Inventory["Inventory Module"]
            InvAPI[Controllers]
            InvApp[Application Services]
            InvDomain[Domain Layer]
        end
        SharedKernel[Shared Kernel\nCommon Utilities, Base Types]
    end

    IdentityAPI --> IdentityApp --> IdentityDomain
    OrdersAPI --> OrdersApp --> OrdersDomain
    InvAPI --> InvApp --> InvDomain

    OrdersDomain -.->|Domain Event: OrderConfirmed| InvApp
    IdentityDomain --> SharedKernel
    OrdersDomain --> SharedKernel
    InvDomain --> SharedKernel
```

> **Callout:** Modules never import each other's Domain layers directly. Cross-module communication happens only via Application Services or Domain Events — see [Modular Monolith Structure](#modular-monolith-structure).

---

## Bounded Contexts

Each Bounded Context corresponds to a business domain in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) and uses [15-GLOSSARY.md](15-GLOSSARY.md) terminology exactly.

| Bounded Context | Responsibility | Boundary |
|---|---|---|
| Identity | Authentication, Session, account identity for all actor types | Owns "who is this actor"; does not own what they're allowed to do (see Authorization) |
| Marketplace | Discovery, hyperlocal search, storefront presentation to Customers | Owns Customer-facing browse/discovery; does not own Product or Store data itself |
| Merchant | Merchant registration, Approval, Suspension, Reactivation | Owns the Merchant Lifecycle (see [13-BUSINESS-RULES.md § Merchant Management](13-BUSINESS-RULES.md#merchant-management)) |
| Catalog | Products, Categories, Brands, Variants, SKUs, Pricing | Owns what a Merchant sells and how it's described |
| Inventory | Stock levels, Reservations, Adjustments, Transfers, Warehouses | Owns the single truth of sellable quantity |
| Orders | Order creation, lifecycle, cancellation, modification | Owns the Order state machine; delegates payment/delivery to their own contexts |
| Payments | Payment initiation, verification, refunds, settlement | Owns money movement; isolates all payment-provider integration |
| Delivery | Rider assignment, tracking, completion, failure/redelivery | Owns fulfillment logistics once an Order is ready |
| CRM | Customer recognition, Loyalty, Rewards | Owns merchant-customer relationship data |
| Marketing | Coupons, Promotions, Campaigns | Owns merchant-initiated demand generation |
| Analytics | Aggregated business insight derived from other contexts | Read-only consumer of other contexts' events/data |
| Notifications | Push, SMS, Email dispatch | Owns delivery of messages; does not decide business content beyond templating |
| POS | In-person and Offline POS sale recording | Owns counter-sale recording and local Synchronization |
| Admin | Platform Administrator and Super Administrator tooling | Owns moderation, oversight, and platform policy enforcement |
| Reporting | Sales, Inventory, Financial, Merchant, Platform reports | Read-only aggregation surface across contexts, per [13-BUSINESS-RULES.md § Reports](13-BUSINESS-RULES.md#reports) |

```mermaid
flowchart LR
    Identity --> Merchant
    Identity --> Marketplace
    Merchant --> Catalog
    Catalog --> Inventory
    Inventory --> Orders
    Orders --> Payments
    Orders --> Delivery
    Orders --> POS
    Orders --> CRM
    Merchant --> Marketing
    Orders --> Analytics
    Inventory --> Analytics
    Payments --> Analytics
    Analytics --> Reporting
    Admin --> Merchant
    Admin --> Orders
    Orders --> Notifications
    Delivery --> Notifications
    Payments --> Notifications
```

---

## Modular Monolith Structure

- **Module boundaries** mirror [Bounded Contexts](#bounded-contexts) exactly — one module per context, no exceptions.
- **Dependency rules:** a module may depend on another module's public Application Service interface only. Direct access to another module's Domain layer, or its database tables, is forbidden.
- **Communication patterns:** synchronous calls for request/response needs within a single transaction boundary (e.g., Orders checking Inventory availability); Domain Events for anything that can be handled asynchronously (e.g., Orders confirming triggers Notifications).
- **Shared Kernel:** a small, deliberately minimal set of cross-cutting types used by all modules — identifiers, money/currency value objects, base error types, and glossary-aligned enums (e.g., Order Status). The Shared Kernel changes rarely and only by cross-team agreement, since every module depends on it.
- **Common utilities:** logging, configuration access, and validation helpers live outside any domain module so no business module owns technical plumbing.
- **Internal APIs:** each module exposes a narrow, versioned internal interface (its Application Services) that is the *only* legal entry point for other modules — this is what makes later [microservice extraction](#future-evolution) possible without a rewrite.
- **Module ownership:** each Bounded Context has a single clear owner responsible for its correctness against [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), even while the team is small enough that one person may own several.

### Architecture Decision: Modular Monolith over Microservices at Launch

| Aspect | Detail |
|---|---|
| WHY | A small team cannot safely operate distributed-systems complexity while also proving product-market fit in Butuan City |
| Benefits | Single deployable, simpler debugging, no network-call overhead between domains, faster iteration |
| Trade-offs | Requires strong internal discipline to prevent modules from silently coupling; scaling is coarser-grained than true microservices |
| Alternatives Considered | Microservices from day one (rejected: operational overhead disproportionate to team size and launch scope); pure unstructured monolith (rejected: would not survive [Future Evolution](#future-evolution)) |
| Future Impact | Because module boundaries are enforced now, extraction into services later is a deployment change, not a redesign |

---

## Frontend Architecture

- **Application structure:** one Web application (`apps/web`, Next.js) hosting the Consumer, Merchant Dashboard, and Admin Console surfaces, and one Mobile application (`apps/mobile`, Expo/React Native) hosting the Consumer and Rider surfaces — see [Mobile Architecture](#mobile-architecture). Both share a common component and design-system layer via `packages/`, so each surface's complexity stays scoped to its actual users without duplicating logic per platform.
- **Routing:** file-system-based routing per surface (Next.js App Router on Web, Expo Router on Mobile), organized around the user journeys defined in [01-PRODUCT.md § User Journeys](01-PRODUCT.md#user-journeys).
- **State management:** server state (Orders, Products, Inventory) is fetched and cached via a dedicated data-fetching layer shared across Web and Mobile through `packages/api-client`; local/UI state is kept minimal and colocated with components.
- **Server Components vs. Client Components:** default to server-rendered views for data-heavy, read-mostly screens on Web (catalog browse, reports); use client-rendered components only where interactivity demands it (checkout, POS, forms). Mobile has no Server Component equivalent — see [Mobile Architecture](#mobile-architecture) for how it achieves the same data-freshness goals.
- **Forms & Validation:** all form input, on Web and Mobile alike, is validated against the exact same schemas the backend enforces, via `packages/validation` — so a Customer or Merchant never submits data the backend will reject for a reason the UI could have caught first, and a validation rule is never redefined per platform.
- **Error handling:** every user-facing error, on any platform, maps to a business-meaningful message consistent with [13-BUSINESS-RULES.md § Exception Flows](13-BUSINESS-RULES.md), never a raw technical error.
- **Caching:** read-heavy data (catalog, store info) is cached client-side with clear invalidation triggered by relevant domain events; payment and order-critical data is never served stale, on Web or Mobile.
- **Offline behavior:** the POS client and the Mobile app are the frontend surfaces required to function fully or substantially offline (see [Offline-First Strategy](#offline-first-strategy) and [Offline Mobile Strategy](#offline-mobile-strategy)); Web surfaces outside POS degrade to a clear "reconnect required" state rather than silently failing.
- **Responsive design:** every merchant-facing and consumer-facing Web view is designed mobile-first per [00-VISION.md § Guiding Principles](00-VISION.md#guiding-principles), with desktop as the enhancement, not the baseline; the Mobile app is natively mobile and additionally satisfies the platform-specific adaptations in [12-DESIGN-SYSTEM.md § Platform-Specific Adaptations](12-DESIGN-SYSTEM.md#platform-specific-adaptations).

## Monorepo Architecture

> **New in v2.0.** eBalangay's client surfaces expanded from Web-only to Web + Mobile + future Desktop; the monorepo is the mechanism that keeps this expansion from multiplying maintenance cost. The authoritative repository structure is defined in [14-CODING-STANDARDS.md § Repository Standards](14-CODING-STANDARDS.md#repository-standards) — this section explains the architectural reasoning; it does not restate the tree.

The monorepo holds three categories of code: **apps** (thin, platform-specific shells — Web, Mobile, and, as they're extracted, dedicated Admin/Rider/Merchant/Warehouse/Supplier/Desktop apps), **packages** (every piece of business logic, validation, typing, and design implementation that must be identical across platforms), and **infrastructure/docs/scripts** (cross-cutting, non-application concerns). No backend architectural concept changes because of this — the Modular Monolith in [Bounded Contexts](#bounded-contexts) is unaffected; what changes is that it now has more than one first-party client consuming it, per [API Consumers](#api-consumers).

```mermaid
flowchart TB
    subgraph Apps["apps/ (platform shells)"]
        WebApp[web]
        MobileApp[mobile]
        FutureApps["future/* (admin, rider, merchant,\nwarehouse, supplier, desktop)"]
    end
    subgraph Packages["packages/ (shared logic)"]
        ApiClientPkg[api-client]
        AuthPkg[auth]
        ValidationPkg[validation]
        TypesPkg[types]
        DesignSystemPkg[design-system + ui]
        HooksPkg[hooks]
        ConstantsPkg[constants]
        ConfigPkg[config]
        UtilsPkg[utils]
    end
    Apps --> Packages
    Packages -->|typed, versioned contract| BackendAPI[apps/api]
```

### Architecture Decision: Thin Apps, Fat Packages

| Aspect | Detail |
|---|---|
| WHY | Every new client platform (Mobile now, Desktop later) must cost roughly the cost of building a new UI shell — not the cost of re-implementing business logic, validation, and API integration a second time |
| Benefits | A Business Rule change, a validation fix, or a new API field reaches every platform through one package update; per-platform code review only has to reason about rendering, not business correctness |
| Trade-offs | Requires continuous discipline (enforced in [Code Review Checklist](14-CODING-STANDARDS.md#code-review-checklist)) to resist the temptation to write "just this one thing" directly in an app for speed |
| Future Evolution | Directly enables the app-extraction path in [14-CODING-STANDARDS.md § Architecture Decision: App Extraction from Web and Mobile](14-CODING-STANDARDS.md#architecture-decision-app-extraction-from-web-and-mobile) |

## Shared Package Architecture

Each package under `packages/` (per [14-CODING-STANDARDS.md § Shared Package Standards](14-CODING-STANDARDS.md#shared-package-standards)) is architecturally scoped as follows:

| Package | Architectural Role |
|---|---|
| `api-client` | The sole Infrastructure-adjacent boundary between any client and [04-API.md](04-API.md) — equivalent in spirit to a Repository interface, but for API consumption rather than persistence |
| `auth` | Abstracts token storage per platform behind one interface, so Authentication Architecture (below) is expressed once and implemented per platform only where the OS forces a difference |
| `types` | The client-side mirror of [03-DATABASE.md § Domain Models](03-DATABASE.md#domain-models) and [04-API.md](04-API.md) contracts — this is what lets TypeScript itself catch a client/server contract drift at compile time |
| `validation` | The client-side mirror of the same Zod-equivalent schemas the backend's [NestJS Standards § Pipes](14-CODING-STANDARDS.md#nestjs-standards) enforce — one schema, enforced twice, never defined twice |
| `design-system` + `ui` | The implementation layer for [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md) — tokens are platform-agnostic data; `ui` components adapt rendering per platform from the same semantic input |

No package depends on an `apps/*` directory — dependency flows one way, from apps into packages, never the reverse, which is what keeps a package usable by a future Desktop app that doesn't exist yet.

## Mobile Architecture

The Mobile app (`apps/mobile`) is a React Native/Expo client consuming the exact same [04-API.md](04-API.md) contract as Web, through the same `packages/api-client`. It is not a second product — it is the Consumer and Rider experience of the one eBalangay platform, rendered natively. Native-only capabilities (Camera for Proof of Delivery per [12-DESIGN-SYSTEM.md § Rider Components](12-DESIGN-SYSTEM.md#rider-components), Location for Delivery tracking, Secure Store for credentials, Notifications for push) are accessed through thin wrappers inside `apps/mobile` per [14-CODING-STANDARDS.md § React Native & Expo Standards](14-CODING-STANDARDS.md#react-native--expo-standards) — shared packages remain platform-agnostic and never import a native module directly.

## API Consumers

[04-API.md](04-API.md)'s versioned REST contract was already platform-independent by design — this expansion changes *who* consumes it, not the contract itself:

| Consumer | Status | Notes |
|---|---|---|
| Web (`apps/web`) | Active | Via `packages/api-client` |
| Mobile (`apps/mobile`) | Active | Via the same `packages/api-client`; no mobile-specific API version or shape |
| Future Desktop | Planned | Will consume the same contract through the same package the moment it exists |
| Future Partner APIs | Reserved | Scoped, permission-limited subset of the existing contract per [04-API.md § Future API Evolution](04-API.md#future-api-evolution) — introduced only once a real partner need exists |
| Future Public APIs | Reserved | Same pattern as Partner APIs, gated behind the same platform-trust sequencing as [00-VISION.md § Long-Term Strategy](00-VISION.md#long-term-strategy) |

> **Callout:** No endpoint is ever designed "for mobile" or "for web" — [04-API.md](04-API.md)'s standards (pagination, error shape, idempotency) already assumed a heterogeneous client population. Multi-platform support required zero API redesign, which is the point of API-First architecture stated from [02-ARCHITECTURE.md § Architecture Philosophy](#architecture-philosophy) onward.

## Offline Mobile Strategy

Mobile extends the same [Offline-First Strategy](#offline-first-strategy) pattern already defined for POS — a queued local action, replayed in sequence once connectivity returns, with conflicts surfaced rather than silently resolved. Two mobile-specific additions:

- **Rider offline resilience:** a Rider's Delivery status updates (picked up, in transit) are queued locally exactly like a POS sale when connectivity drops mid-route, and synchronized on reconnect following the same [13-BUSINESS-RULES.md § POS-002](13-BUSINESS-RULES.md#pos)-equivalent sequencing discipline.
- **Local data encryption:** because a mobile device is physically outside eBalangay's control to a greater degree than a POS terminal, queued Mobile data is encrypted at rest via Expo Secure Store, per [09-SECURITY.md § Offline Data Encryption (Mobile)](09-SECURITY.md#offline-pos-security).

No new Bounded Context or backend concept is introduced by this — Mobile's offline queue reconciles into the same Orders/Delivery/Inventory Application Services that POS already uses.

## Backend Architecture

- **Module organization:** each backend module (per [Bounded Context](#bounded-contexts)) is internally layered into Presentation (controllers), Application, Domain, and Infrastructure sub-layers.
- **Application layer:** orchestrates use cases — coordinates Domain objects and Infrastructure without containing business rules itself.
- **Domain layer:** the only place business rules from [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) are encoded — entities, value objects, domain services (see [Domain-Driven Design](#domain-driven-design)).
- **Infrastructure layer:** implements technical concerns (persistence, external integrations) behind interfaces defined by the Domain/Application layers, so the Domain never depends on a specific technology.
- **Shared modules:** cross-cutting concerns (auth guards, logging, configuration, validation pipes) are provided as reusable, injectable building blocks — never duplicated per module.
- **Dependency injection:** used throughout to keep Domain logic testable and Infrastructure swappable.
- **Validation:** schema-based request validation happens at the API boundary before any Application Service logic runs, keeping the Domain layer free of malformed input concerns.
- **Logging:** structured, correlation-ID-tagged logging at module boundaries (see [Logging](#logging)).
- **Configuration:** centrally managed and environment-scoped (Development/Staging/Production), never hardcoded per module.
- **Error handling:** domain-level errors are distinct, typed, and mapped consistently to API-facing errors — technical exceptions never leak business-meaningless detail to the client.

---

## Domain-Driven Design

| DDD Concept | Application in eBalangay |
|---|---|
| Aggregates | A consistency boundary such as an Order (with its line items) or a Merchant (with its Stores) — see [15-GLOSSARY.md § Aggregate](15-GLOSSARY.md) |
| Entities | Objects with identity and lifecycle within an Aggregate (e.g., a Product within Catalog) |
| Value Objects | Immutable, identity-less concepts such as Money, Address, or SKU |
| Repositories | The only sanctioned way a module persists or retrieves its Aggregates, abstracting the Database Architecture from Domain logic |
| Domain Services | Business logic that doesn't naturally belong to a single Entity (e.g., Stock Reservation logic spanning multiple products in one Order) |
| Application Services | Use-case orchestration exposed as each module's Internal API (see [Modular Monolith Structure](#modular-monolith-structure)) |
| Domain Events | Facts that have happened within a Bounded Context (e.g., `OrderConfirmed`), published for other contexts to react to |
| Factories | Encapsulate the correct creation of complex Aggregates (e.g., constructing a valid Order with Reservations) |
| Specifications | Encapsulate reusable business rule predicates (e.g., "is this Store within an active Zone and Open") so rule logic isn't duplicated ad hoc |

Every Bounded Context's Domain layer must trace its rules directly to a numbered rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) — a Domain object with no traceable business rule justification should not exist.

---

## Event-Driven Architecture

- **Domain Events** are raised within a Bounded Context to record that something meaningful happened (e.g., `StockReserved`, `PaymentConfirmed`). They are consumed synchronously within the same module or asynchronously by others.
- **Integration Events** are the subset of Domain Events intentionally published for other Bounded Contexts to consume — the formal, versioned contract between modules.
- **BullMQ / Redis** provide the queueing backbone for asynchronous work: Notification dispatch, POS Synchronization processing, Delivery-assignment retries.
- **Background Jobs** handle anything that should not block a user-facing request: sending notifications, reconciling Offline POS batches, generating Reports.
- **Retries** use bounded, exponential backoff — a transient failure (e.g., a Notification provider timeout) is retried automatically; a business-rule failure (e.g., insufficient Stock) is never blindly retried.
- **Dead Letter Queue** captures jobs that exhaust retries, ensuring failures are surfaced to Administrators rather than silently dropped — directly supporting [13-BUSINESS-RULES.md § Audit Logs](13-BUSINESS-RULES.md#platform-rules).
- **Event Naming** follows a strict `Context.EntityPastTenseVerb` convention (e.g., `Orders.OrderConfirmed`, `Inventory.StockReserved`) so event provenance is always traceable to a Bounded Context.

### Architecture Decision: Domain Events over Direct Cross-Module Calls for Non-Critical-Path Work

| Aspect | Detail |
|---|---|
| WHY | Keeps modules decoupled and keeps user-facing requests fast by deferring non-essential work |
| Benefits | Modules can evolve independently; a slow downstream concern (e.g., SMS delivery) never blocks an Order from confirming |
| Trade-offs | Introduces eventual consistency for non-critical effects; requires disciplined event-naming and Dead Letter monitoring |
| Alternatives Considered | Synchronous calls everywhere (rejected: couples module uptime and creates cascading latency) |
| Future Impact | The same event contracts become the integration mechanism if a context is later extracted into its own service |

---

## Authentication Architecture

Authentication establishes actor Identity (per [15-GLOSSARY.md § Identity](15-GLOSSARY.md)) before any Authorization decision is made. All actor types (Customer, Merchant, Store Employee, Rider, Warehouse Staff, Supplier, Administrator, Super Administrator) authenticate through one common Identity module, ensuring a single, consistent Session and credential model platform-wide rather than a bespoke scheme per actor type. Verification of a claimed identity (contact method, business registration) is enforced per [13-BUSINESS-RULES.md § Customer/Merchant Management](13-BUSINESS-RULES.md#customer-management) before the corresponding capabilities unlock.

## Authorization Architecture

- **RBAC** (Role-Based Access Control) is the sole authorization model, matching [13-BUSINESS-RULES.md § Roles, Permissions & RBAC](13-BUSINESS-RULES.md#roles-permissions--rbac) exactly — no parallel or ad hoc permission scheme is permitted.
- **Permission hierarchy:** Super Administrator > Administrator (scoped to an assigned Market/Region — see [03-DATABASE.md § Market / Region](03-DATABASE.md#full-domain-model-documentation)) > Merchant (scoped to own Stores) > Store Employee (scoped subset of Merchant permissions) > Rider / Warehouse Staff / Supplier (scoped to their own operational role) > Customer (scoped to own account/orders).
- **Market/Region as a first-class scope, not an implicit concept:** every Administrator's scope check resolves against a real Market/Region record (owned by the `shared` schema per [03-DATABASE.md § Schema Organization](03-DATABASE.md#schema-organization)), not an informal label — this is what makes RBAC-003 enforceable and what a Platform report (REP-005) aggregates by.
- Authorization checks are enforced at the Application Service boundary of every module — never left to the frontend to police alone.

---

## Offline-First Strategy

Offline capability is not a POS-only feature; it is an architectural property applied wherever [13-BUSINESS-RULES.md § POS](13-BUSINESS-RULES.md#pos) and related rules require it.

```mermaid
flowchart LR
    A[Action Taken Offline] --> B[Recorded to Local Queue]
    B --> C{Connectivity Available?}
    C -->|No| B
    C -->|Yes| D[Batch Sent for Synchronization]
    D --> E{Conflict Detected?}
    E -->|No| F[Applied to Central State]
    E -->|Yes| G[Flagged for Merchant Review]
    G --> H[Merchant Resolves Conflict]
    H --> F
```

- **Synchronization:** queued local actions are replayed against the central system in original local sequence, per [13-BUSINESS-RULES.md § POS-002](13-BUSINESS-RULES.md#pos).
- **Conflict Resolution:** conflicts (e.g., stock oversold across two offline devices) are never silently auto-resolved in a way that could hide a business problem — they surface to the Merchant, consistent with [13-BUSINESS-RULES.md § Non-Negotiables of stock accuracy](13-BUSINESS-RULES.md#inventory).
- **Retry Strategy:** synchronization retries automatically on reconnect with exponential backoff; it never silently discards a queued action.
- **Local Storage:** the offline client persists queued actions durably on-device so an app restart or crash does not lose recorded sales.
- **Queueing:** local queue preserves strict ordering per device to keep reconciliation deterministic.
- **Recovery:** if synchronization fails midway, the process resumes from the last successfully applied item, never reprocessing a committed action twice.

---

## POS Architecture

The POS module is architected as a local-first client with a thin, well-defined synchronization boundary to the backend. A sale is considered valid the moment it is recorded locally — the backend's role is to durably absorb and reconcile that fact, never to gate whether it happened (see [13-BUSINESS-RULES.md § POS-001](13-BUSINESS-RULES.md#pos)). Receipts are generated client-side at time of sale so they are available even before synchronization completes. The POS module shares its Inventory reservation logic with the Orders module through the same Application Service interface, ensuring one true Stock state regardless of sales channel.

---

## Integration Architecture

| Integration | Purpose | Isolation Approach |
|---|---|---|
| PayMongo (gateway) | Payment processing per [13-BUSINESS-RULES.md § Payments](13-BUSINESS-RULES.md#payments) | Accessed only through the Payments module's Infrastructure layer, behind a provider-agnostic internal interface |

> **Callout — PayMongo Is the Single Gateway, Not One of Three Integrations:** PayMongo is the one payment gateway integration. GCash (PAY-002) and Maya (PAY-003) are **payment methods processed through PayMongo**, not separate direct integrations — the Payments module holds one provider adapter (PayMongo), and a `method` field on the Payment/Transaction record (per [03-DATABASE.md § Payment](03-DATABASE.md#full-domain-model-documentation)) distinguishes which rail was used. This means one webhook source, one signature-verification implementation, and one failure surface to monitor — see [04-API.md § Webhook Standards](04-API.md#webhook-standards).
| Firebase | Push Notification delivery | Accessed only through the Notifications module |
| Google Maps | Address resolution, Zone/distance calculation for Delivery | Accessed only through the Delivery module |
| Cloudflare R2 | Object storage for product images and receipts | Accessed only through a shared Storage utility, never called directly by domain modules |

### Architecture Decision: Provider-Agnostic Internal Interfaces for All External Integrations

| Aspect | Detail |
|---|---|
| WHY | Payment and notification providers are business-critical but not business logic; the domain must not depend on any single vendor |
| Benefits | A provider can be replaced or added (e.g., a new payment method) without touching Orders or Payments domain logic |
| Trade-offs | Slightly more upfront abstraction work than calling a vendor SDK directly |
| Alternatives Considered | Direct vendor SDK calls throughout (rejected: creates vendor lock-in and scatters provider-specific error handling across the codebase) |
| Future Impact | New markets (Caraga, Mindanao) may require additional local payment/logistics providers with no domain-layer changes |

---

## API Layer

- **REST Standards:** resource-oriented endpoints per Bounded Context, using conventional HTTP verbs and status codes; business errors return structured, business-meaningful error codes traceable to a rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md).
- **Versioning:** the API is explicitly versioned so client applications (Consumer, Merchant Dashboard, POS) can evolve independently of backend releases.
- **Validation:** every request is schema-validated at the boundary before reaching Application Services.
- **Error Handling:** errors are categorized as validation, business-rule, authorization, or system errors, each mapped to a distinct, consistent response shape.

## Database Architecture Overview

PostgreSQL serves as the single system of record for all Bounded Contexts. Each module owns its own logical schema boundary within the same physical database at this stage of scale — no module reads or writes another module's tables directly; all cross-module data access happens through Application Services. This preserves the option to later split modules into separate databases (see [Future Evolution](#future-evolution)) without redesigning ownership. Table design, indexing, and schema detail are explicitly out of scope for this document and belong to `DATABASE.md`.

## Caching Strategy

Redis serves two distinct purposes, kept conceptually separate: **application caching** (reducing repeated reads of catalog/store data that changes infrequently) and **queue backing** (BullMQ job storage). Cached data is always treated as disposable and reconstructable from PostgreSQL — nothing is ever cache-only. Payment and order-confirmation state is never served from cache in a way that could be stale at a decision point.

---

## Deployment Architecture

```mermaid
flowchart LR
    subgraph Dev["Development"]
        DevLocal[Local Docker Compose]
    end
    subgraph Staging
        StagingApp[Staging Deployment]
        StagingDB[(Staging PostgreSQL)]
    end
    subgraph Production
        ProdApp[Production Deployment]
        ProdDB[(Production PostgreSQL)]
    end

    DevLocal -->|CI: GitHub Actions| Staging
    Staging -->|Promotion after validation| Production
```

- **Development:** local Docker-based environment mirroring production services (PostgreSQL, Redis) for parity.
- **Staging:** a production-like environment used to validate releases before they reach real Merchants and Customers.
- **Production:** the live environment serving Butuan City, deployed via automated CI/CD (GitHub Actions), with frontend surfaces hosted on Vercel and backend/services hosted on DigitalOcean, containerized via Docker for consistency across environments.

## Monitoring

Sentry captures application errors and exceptions across frontend and backend; Prometheus collects system and application metrics (request latency, queue depth, job failure rate); Grafana visualizes these metrics for Administrators and engineering to observe platform health in line with [13-BUSINESS-RULES.md § Reports — Platform](13-BUSINESS-RULES.md#reports).

## Logging

Loki aggregates structured logs from all containers, correlated by request/trace ID across module boundaries, so a single Order's journey through Orders → Payments → Delivery can be reconstructed end-to-end during investigation.

## Observability

Observability is the composite of Monitoring (metrics), Logging (structured logs), and error tracking (Sentry), deliberately built so that a Platform Administrator or engineer can answer "what happened and why" without needing direct database access — satisfying the Observability Non-Functional Requirement in [01-PRODUCT.md § Non-Functional Requirements](01-PRODUCT.md#non-functional-requirements).

## Security Architecture Overview

Security is applied in layers: transport encryption for all client-server communication, authenticated and authorized access enforced at every module boundary (see [Authentication Architecture](#authentication-architecture) and [Authorization Architecture](#authorization-architecture)), least-privilege scoping of all external provider credentials, and immutable audit logging of every consequential action per [13-BUSINESS-RULES.md § Audit Logs](13-BUSINESS-RULES.md#platform-rules). Detailed security controls, threat modeling, and compliance posture are the subject of a dedicated `SECURITY.md`.

---

## Scalability Strategy

| Stage | Scaling Approach |
|---|---|
| Butuan | Single-region deployment; modest container counts; correctness and reliability prioritized over throughput |
| Caraga | Horizontal scale-out of stateless application containers; Zone-based Delivery logic begins to matter operationally |
| Mindanao | Regional data/traffic growth managed by scaling database read capacity and cache layers; module boundaries validated under real multi-region load |
| Philippines | Bounded Contexts under the highest sustained load become candidates for extraction into independently scaled services (see [Future Evolution](#future-evolution)) |

This progression directly mirrors [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy) — architecture scale-out is never ahead of proven business scale-out.

## Cost Optimization

Infrastructure is provisioned to match current, not aspirational, load — the Modular Monolith's single-deployable nature avoids the fixed operational overhead multiple independently-hosted services would otherwise require at this scale. Managed services (PostgreSQL, Redis, object storage) are preferred over self-hosted equivalents while team size is small, trading a modest premium for reduced operational burden per [01-PRODUCT.md § Product Constraints](01-PRODUCT.md#product-constraints).

## Disaster Recovery

Production PostgreSQL is backed up on a regular, automated schedule with tested restore procedures; object storage (Cloudflare R2) is durable by design. Recovery objectives prioritize Orders, Payments, and Inventory state above all else, consistent with their status as business-critical in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md). A documented recovery runbook is required before Production launch in Butuan City.

Redis is a distinct recovery concern from PostgreSQL: because it backs BullMQ's in-flight background jobs (Notification dispatch, POS Synchronization processing, Report generation) in addition to disposable cache data, Redis persistence and a post-restart job-reconciliation check are required — see [03-DATABASE.md § Backup Strategy](03-DATABASE.md#backup-strategy) for the specific mechanism.

## Architecture Constraints

| Constraint | Description |
|---|---|
| Team Size | Architecture complexity must remain operable by the small team described in [01-PRODUCT.md § Product Constraints](01-PRODUCT.md#product-constraints) |
| Budget | Managed-service costs must track actual Butuan City usage, not projected national scale |
| Connectivity | Core workflows must assume intermittent connectivity as the norm, not the exception |
| Regulatory | Payment and data-handling architecture must accommodate Philippine financial and data privacy regulation |
| Timeline | Architecture must support a ruthless MVP scope (see [01-PRODUCT.md § MVP Definition](01-PRODUCT.md#mvp-definition)) without foreclosing later modules |

## Architecture Decision Principles

Every future architectural decision must be evaluated against:

1. **Does it serve a rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md)?** If a decision serves no traceable business rule, it should be questioned.
2. **Does it respect current Bounded Context boundaries?** Cross-boundary shortcuts are rejected even under deadline pressure.
3. **Does it preserve offline capability where required?** Any change touching POS or Orders must explicitly state its offline behavior.
4. **Is it operable by the current team?** Complexity that only a larger team could safely run is deferred until the team is that size.
5. **Does it keep the door open for [Future Evolution](#future-evolution)?** A decision that would make later microservice extraction harder requires explicit justification.

Every such decision should be recorded using the same format used throughout this document: **WHY, Benefits, Trade-offs, Alternatives Considered, Future Impact.**

## Future Evolution

Because each Bounded Context already exposes only a narrow Application Service interface and communicates cross-context exclusively through Domain/Integration Events (see [Event-Driven Architecture](#event-driven-architecture)), any context under disproportionate load or team-ownership pressure — most plausibly Orders, Payments, or Delivery as national scale approaches — can be extracted into an independently deployed service. The extraction changes only *where* the module's Infrastructure layer runs and *how* its events are transported; its Domain and Application layers, and the business rules they encode, do not change. This is the specific payoff of choosing a disciplined Modular Monolith at launch: the eventual move to microservices, if and when Philippines-wide scale demands it, is an infrastructure migration, not a rewrite.
