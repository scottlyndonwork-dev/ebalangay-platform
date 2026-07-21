# 01-PRODUCT.md

**eBalangay — Product Bible**

> This document defines **what** eBalangay is and **why** it exists as a product. It is subordinate to [00-VISION.md](00-VISION.md) in all cases — where a product decision here appears to conflict with the Vision, the Vision wins and this document must be revised, not the other way around.
>
> This is not a technical specification. It contains no database design, no APIs, no technology choices, and no code. Implementation lives in `ARCHITECTURE.md`, `DATABASE.md`, and `API.md`, and must be traceable back to a decision made here.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Product Overview](#product-overview)
3. [Product Vision Alignment](#product-vision-alignment)
4. [Product Philosophy](#product-philosophy)
5. [Product Principles](#product-principles)
6. [Problem Statement](#problem-statement)
7. [Market Opportunity](#market-opportunity)
8. [Customer Segments](#customer-segments)
9. [User Personas](#user-personas)
10. [Product Ecosystem](#product-ecosystem)
11. [Marketplace Overview](#marketplace-overview)
12. [Core Product Modules](#core-product-modules)
13. [Platform Strategy](#platform-strategy)
14. [Product Features](#product-features)
15. [MVP Definition](#mvp-definition)
16. [Out of Scope](#out-of-scope)
17. [User Journeys](#user-journeys)
18. [Product Workflows](#product-workflows)
19. [Functional Requirements](#functional-requirements)
20. [Non-Functional Requirements](#non-functional-requirements)
21. [Product Constraints](#product-constraints)
22. [Business Objectives](#business-objectives)
23. [Success Metrics](#success-metrics)
24. [Product Roadmap Overview](#product-roadmap-overview)
25. [Feature Prioritization Framework](#feature-prioritization-framework)
26. [Risks](#risks)
27. [Assumptions](#assumptions)
28. [Product Glossary](#product-glossary)
29. [Conclusion](#conclusion)

---

## Executive Summary

eBalangay is a hyperlocal commerce platform that gives Philippine MSMEs — starting in Butuan City — a single, affordable, integrated way to sell, operate, fulfill, and grow. Where existing tools force a merchant to stitch together a point-of-sale system, an inventory spreadsheet, a delivery arrangement, and a separate payments flow, eBalangay unifies these into one product built around the realities of Philippine business: intermittent connectivity, modest devices, thin margins, and deep community trust. This document is the Product Bible: the single source of truth for what eBalangay is, who it is for, what it must do at each stage, and what it must deliberately not do yet. It exists so that every designer, engineer, QA analyst, AI coding agent, and future hire can build the correct thing without needing to ask what the product is supposed to be.

## Product Overview

eBalangay is composed of two connected surfaces — a **consumer-facing marketplace** and a **merchant-facing operating system** — bound together by shared order, payment, delivery, and identity infrastructure. A customer opens the consumer app to discover and buy from local merchants; a merchant opens the merchant dashboard (and, at the counter, the Offline POS) to manage products, inventory, orders, and their storefront. Riders, warehouse staff, suppliers, and administrators operate supporting surfaces that keep the marketplace trustworthy and fulfillable. All of these surfaces are expressions of one underlying platform — this is what [00-VISION.md § Vision](00-VISION.md#vision) means by "Digital Operating System": not a bundle of apps, but one coherent system multiple actors plug into.

## Product Vision Alignment

Every section of this document exists to answer one question: does this serve the Vision? Concretely:

| Vision Commitment | How the Product Honors It |
|---|---|
| [Mission](00-VISION.md#mission): affordable, accessible, integrated tools | Single platform, single relationship, single learning curve — replacing fragmented paid tools with one accessible product |
| [Vision](00-VISION.md#vision): Digital Operating System | Modules ([Core Product Modules](#core-product-modules)) are designed to interoperate by default, not as isolated features |
| [Guiding Principles](00-VISION.md#guiding-principles): Mobile-first, Offline-first | Reflected directly in [Non-Functional Requirements](#non-functional-requirements) and the Offline POS module |
| [Guiding Principles](00-VISION.md#guiding-principles): Merchant-centric | Reflected in prioritization: see [MVP Definition](#mvp-definition) and [Feature Prioritization Framework](#feature-prioritization-framework) |
| [Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy): Butuan → Caraga → Mindanao → Philippines | Reflected in [Product Roadmap Overview](#product-roadmap-overview), which does not skip stages |
| [Non-Negotiables](00-VISION.md#non-negotiables) | Reflected as hard boundaries in [Out of Scope](#out-of-scope) and [Product Constraints](#product-constraints) |

## Product Philosophy

We build for the merchant who is already working hard, not for the merchant we wish existed. Every feature is judged by whether it reduces real friction in a real Philippine MSME's day — not by whether it is impressive, novel, or common in software built for other markets. When a feature is genuinely useful but not yet essential, it waits; complexity introduced before it is needed is a cost paid by the merchants who can least afford it. This philosophy is the product-level expression of [00-VISION.md § Company Philosophy](00-VISION.md#company-philosophy).

## Product Principles

These extend [00-VISION.md § Guiding Principles](00-VISION.md#guiding-principles) into product-level judgment calls:

- **One relationship, not many tools.** A merchant should never need a second product to do what eBalangay claims to cover.
- **Works at the counter, not just at the desk.** Every merchant-facing capability must be usable standing at a counter on a phone, not only seated at a computer.
- **Never blocks on connectivity.** If a workflow can conceivably happen without signal (a sale, a stock check), it must.
- **Progressive complexity.** A first-day merchant and a two-year merchant should both find the product usable — advanced capability must not tax the newcomer.
- **Trust is a feature.** Verification, transparency, and dispute resolution are treated as core product surface area, not backend housekeeping.

## Problem Statement

Philippine MSMEs lose time, money, and growth potential to a fragmented, expensive, and connectivity-fragile digital toolset, and are structurally underserved outside major metro markets. See [00-VISION.md § The Problems We Are Solving](00-VISION.md#the-problems-we-are-solving) for the full structural framing. At the product level, this manifests as:

- Merchants tracking inventory and sales by hand or across disconnected apps, producing errors and blind spots.
- Merchants unable to reach customers beyond foot traffic, capping revenue at physical footprint.
- Merchants losing sales entirely during connectivity outages because their tools require constant connection.
- Delivery arranged informally and unreliably, with no shared accountability between merchant, rider, and customer.
- No shared, portable trust signal a small merchant can build and carry (reviews, fulfillment history, verification).

## Market Opportunity

Butuan City and the wider Caraga region contain a dense population of MSMEs currently served by informal tools, generic global software not built for local conditions, or nothing at all. Nationally, MSMEs are recognized as the primary driver of Philippine employment and local economic activity, yet remain the least digitally served segment relative to their economic weight (see [00-VISION.md § Opportunities](00-VISION.md#opportunities)). Entering through an underserved regional launch market rather than a saturated metro market allows eBalangay to earn deep trust and density before facing entrenched competition — consistent with [00-VISION.md § Long-Term Strategy](00-VISION.md#long-term-strategy).

## Customer Segments

| Segment | Description | Primary Relationship to Platform |
|---|---|---|
| Consumers | Individuals buying from local merchants | Discover, order, pay, receive |
| Merchants (general) | Any business owner selling through eBalangay | Operate storefront, fulfill demand |
| Micro Businesses | Sari-sari stores, single-person vendors, home-based sellers | Lightest-weight onboarding, Offline POS-first |
| Small Businesses | Single-location shops with a few staff | POS + Inventory + basic analytics |
| Medium Businesses | Multi-staff, possibly multi-location operations | Full dashboard, staff roles, warehouse/supplier features |
| Delivery Riders | Independent or platform-affiliated couriers | Accept, fulfill, and earn from deliveries |
| Store Employees | Staff operating POS or fulfillment on a merchant's behalf | Scoped operational access under a merchant account |
| Warehouse Staff | Personnel managing stock at a storage/fulfillment point | Stock accuracy and movement |
| Suppliers | Businesses supplying goods to merchants | Visibility into demand, order fulfillment to merchants |
| Platform Administrators | eBalangay staff operating a market/region | Support, moderation, market operations |
| Super Administrators | Ultimate platform stewards | Policy, integrity, platform-wide oversight |

This directly extends [00-VISION.md § Who We Serve](00-VISION.md#who-we-serve) with product-specific relationship detail.

## User Personas

> **Note:** Personas describe archetypal users to ground product decisions. They are illustrative, not exhaustive, and should be revisited as real usage data accumulates.

### Nanay Elena — Micro Business Owner (Sari-Sari Store)
- **Goals:** Keep the store running smoothly, know what's in stock, avoid running out of best-sellers.
- **Pain Points:** Manual tallying, forgetting who owes credit ("utang"), losing track of stock during busy hours.
- **Needs:** Extremely simple POS that works with no signal; minimal setup.
- **Motivations:** Providing for her family; being a trusted fixture in her community.
- **Technology Literacy:** Low-to-moderate; comfortable with a basic smartphone and messaging apps.
- **Success Criteria:** Faster, error-free transactions; never loses a sale to a system problem.

### Mark — Small Business Owner (Retail Shop)
- **Goals:** Grow beyond walk-in customers, understand what sells, reduce shrinkage.
- **Pain Points:** No visibility into best/worst sellers; delivery arranged informally and unreliably.
- **Needs:** POS + inventory + simple analytics + a way to be discovered online.
- **Motivations:** Growing the business into a second location eventually.
- **Technology Literacy:** Moderate; uses a smartphone and basic business apps daily.
- **Success Criteria:** Measurable increase in orders and repeat customers.

### Ana — Medium Business Manager (Multi-Staff Operation)
- **Goals:** Coordinate staff, manage multiple product lines, keep central visibility over a growing operation.
- **Pain Points:** Staff using inconsistent processes; no role separation; reconciling numbers across shifts.
- **Needs:** Staff roles and permissions, consolidated reporting, supplier coordination.
- **Motivations:** Professionalizing the business to support hiring and expansion.
- **Technology Literacy:** Moderate-to-high.
- **Success Criteria:** Confident, accurate visibility into the whole operation without being present at every register.

### Carlo — Delivery Rider
- **Goals:** Maximize earnings per shift, get clear and fair delivery assignments.
- **Pain Points:** Unclear pickup/drop-off details, disputes over delivery completion, unreliable payout timing.
- **Needs:** Clear task queue, navigation-friendly addresses, transparent earnings.
- **Motivations:** Reliable, dignified livelihood.
- **Technology Literacy:** Moderate; smartphone-native.
- **Success Criteria:** Predictable income, minimal disputes, fair treatment.

### Jhoana — Store Employee
- **Goals:** Complete shifts accurately without needing to "own" the whole business system.
- **Pain Points:** Being given owner-level access she doesn't need or want responsibility for.
- **Needs:** A scoped, simple interface for the tasks she's responsible for.
- **Motivations:** Doing her job well and reliably.
- **Technology Literacy:** Low-to-moderate.
- **Success Criteria:** Can complete a shift's transactions without confusion or escalation.

### Ramil — Warehouse Staff
- **Goals:** Keep stock counts accurate across a storage point serving multiple merchants or locations.
- **Pain Points:** Manual counts, mismatches between physical stock and system stock.
- **Needs:** Simple stock-movement recording, discrepancy visibility.
- **Motivations:** Doing the job right so merchants aren't caught short.
- **Technology Literacy:** Low-to-moderate.
- **Success Criteria:** Stock counts stay trustworthy without extra manual reconciliation.

### Suzette — Supplier
- **Goals:** Understand real merchant demand, fulfill orders reliably, get paid on time.
- **Pain Points:** Guessing demand, informal ordering via chat/calls, payment delays.
- **Needs:** Visibility into orders from merchants, simple fulfillment confirmation.
- **Motivations:** Growing a reliable distribution relationship with more merchants.
- **Technology Literacy:** Moderate.
- **Success Criteria:** Predictable order flow and reliable settlement.

### Rico — Platform Administrator
- **Goals:** Keep the Butuan market healthy — merchants supported, disputes resolved, quality maintained.
- **Pain Points:** No visibility into emerging problems until they become large.
- **Needs:** Operational dashboards, moderation and support tooling.
- **Motivations:** A trustworthy, well-run local marketplace.
- **Technology Literacy:** High.
- **Success Criteria:** Low unresolved dispute rate, healthy merchant retention.

### Divina — Super Administrator
- **Goals:** Protect the integrity of the platform as it scales across markets.
- **Pain Points:** Risk of policy or trust failures compounding across regions.
- **Needs:** Platform-wide policy control, oversight of administrators and market health.
- **Motivations:** Building an institution that lasts and stays trustworthy at scale.
- **Technology Literacy:** High.
- **Success Criteria:** Consistent trust and integrity across every market eBalangay operates in.

### Liza — Consumer
- **Goals:** Buy from trusted local sellers conveniently, without needing to go to the physical store.
- **Pain Points:** Not knowing which local sellers are reliable; inconsistent delivery experiences.
- **Needs:** Clear discovery, trustworthy merchant signals, reliable delivery.
- **Motivations:** Convenience and supporting local businesses.
- **Technology Literacy:** Moderate-to-high.
- **Success Criteria:** Orders arrive reliably from sellers she trusts.

## Product Ecosystem

Every actor in the ecosystem both consumes and contributes trust and value to every other actor. This is the product-level expression of [00-VISION.md § Who We Serve](00-VISION.md#who-we-serve).

```mermaid
flowchart TB
    subgraph Supply
        Supplier
    end
    subgraph Operate
        Merchant
        Employee[Store Employee]
        Warehouse[Warehouse Staff]
    end
    subgraph Fulfill
        Rider[Delivery Rider]
    end
    subgraph Demand
        Consumer
    end
    subgraph Govern
        Admin[Platform Administrator]
        SuperAdmin[Super Administrator]
    end

    Supplier -->|Stock| Merchant
    Merchant -->|Products & Orders| Consumer
    Merchant -->|Tasks| Employee
    Merchant -->|Stock Movement| Warehouse
    Merchant -->|Delivery Requests| Rider
    Rider -->|Fulfillment| Consumer
    Consumer -->|Demand Signal| Merchant
    Admin -->|Support & Moderation| Merchant
    Admin -->|Support & Moderation| Consumer
    Admin -->|Support & Moderation| Rider
    SuperAdmin -->|Policy & Oversight| Admin
```

## Marketplace Overview

- **Consumer Marketplace:** The discovery and buying surface where consumers find and purchase from local merchants.
- **Merchant Marketplace:** The supply side — every merchant storefront, product catalog, and fulfillment capability that composes the marketplace's inventory of offerings.
- **Hyperlocal Marketplace:** Discovery and fulfillment are anchored to physical proximity — a customer primarily sees and can realistically receive goods from merchants who can actually serve them, which is what makes trust, delivery reliability, and community relevance possible at MSME scale.
- **Digital Commerce:** The connective layer — catalog, checkout, payment, and order state — that makes a hyperlocal relationship transactable online rather than only in person.

## Core Product Modules

Each module exists to solve a specific problem named in [Problem Statement](#problem-statement). None are described in terms of implementation — only business purpose.

| Module | Purpose |
|---|---|
| Consumer App | Lets customers discover, order from, and pay local merchants |
| Merchant Dashboard | Central place a merchant manages their entire business |
| Inventory | Gives merchants real-time truth about stock, preventing over-selling and stockouts |
| Products | Lets merchants represent and present what they sell |
| Orders | Tracks a transaction from placement through fulfillment |
| Delivery | Connects merchant fulfillment need with rider capacity |
| Payments | Moves money safely and transparently between all parties |
| Analytics | Turns a merchant's raw activity into decisions they can act on |
| Notifications | Keeps every actor informed of what needs their attention, when it matters |
| POS | Lets a merchant record in-person sales quickly and accurately |
| Offline POS | Ensures sales recording never stops, even without connectivity |
| CRM | Helps merchants recognize and retain repeat customers |
| Marketing | Helps merchants reach and re-engage customers within their trusted network |
| Warehouse | Keeps stock accurate at a storage/fulfillment point serving one or more merchants |
| Supplier | Connects merchant demand with supplier fulfillment |
| Admin | Lets platform staff keep a market healthy, trustworthy, and supported |
| Super Admin | Provides ultimate oversight and policy control across all markets |
| Future AI | Extends the above modules with contextual judgment and automation as the platform matures |

> **Callout — Why "Future AI" is listed but not detailed:** AI is a durable [Strategic Pillar](00-VISION.md#strategic-pillars), not an MVP capability. It is named here to signal architectural and product intent for the future, not to define near-term scope. See [Out of Scope](#out-of-scope) and [Product Roadmap Overview](#product-roadmap-overview).

## Platform Strategy

> **New in v2.0.** eBalangay is designed from day one as a multi-platform ecosystem: one product, reachable through Web, Mobile (Android/iOS), and, in the future, Desktop and third-party integrations — never a separate product per device. This section defines which platform serves which purpose and how capability is kept consistent across all of them; the underlying modules in [Core Product Modules](#core-product-modules) do not change, only how they're delivered.

### Client Applications

| Application | Primary Users | Purpose |
|---|---|---|
| Web | Merchants (Dashboard, POS), Administrators, Super Administrators, Customers | The primary surface for seated, detail-heavy work (Store/Product management, Reports, Platform administration) and for any Customer without the Mobile app installed |
| Mobile (Android/iOS) | Customers, Merchants (on-the-go), Delivery Riders | The primary surface for on-the-go and native-capability-dependent use — Marketplace browsing and ordering, counter-side POS, and especially the Rider experience, which is mobile-only by nature |
| Future Desktop | Merchants, Administrators | Reserved for Medium Business merchants and Administrators who want a persistent, multi-window workspace once real demand justifies it (see [01-PRODUCT.md § Out of Scope](#out-of-scope) discipline applied to platforms, not just features) |
| Future Partner/Public APIs | Suppliers, third-party integrators | Reserved, scoped extensions of the same API described in [04-API.md § Future API Evolution](04-API.md#future-api-evolution) — not a new product surface, a new consumer of the existing one |

### Native Capabilities (Mobile)

The Mobile app exists specifically to use capabilities a browser cannot reliably provide, consistent with [Product Principles — "Works at the counter, not just at the desk"](#product-principles):

| Capability | Product Purpose |
|---|---|
| Camera | Proof of Delivery capture (DEL-003), Product photo capture for Merchants on the go |
| Location | Live Delivery tracking and Rider navigation (per [13-BUSINESS-RULES.md § Delivery](13-BUSINESS-RULES.md#delivery)) |
| Push Notifications | Time-sensitive alerts (new Order, Delivery assignment) that reach a Rider or Merchant even when the app isn't open |
| Secure on-device storage | Credential and queued-offline-data protection, per [09-SECURITY.md § Offline Data Encryption (Mobile)](09-SECURITY.md#offline-pos-security) |

### Cross-Platform Strategy

- **One business, many surfaces.** A Merchant's Store, Products, and Orders are identical whether viewed from Web or Mobile — no platform has "its own" data or logic, per [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) applying identically regardless of client.
- **Platform choice follows use case, not user type.** The same Merchant may use Web at a desk for Reports and Mobile at the counter for POS — eBalangay does not force a Merchant to pick one platform exclusively.
- **No platform-exclusive business feature.** A capability may be *delivered* differently per platform (e.g., Proof of Delivery uses the Mobile camera), but the underlying business capability (Delivery Completion) is never exclusive to a platform in a way that leaves another actor unable to complete their part of a workflow.
- **Progressive platform rollout.** Following the same discipline as [MVP Definition](#mvp-definition), a new platform (Desktop, Partner APIs) is built only once a real, demonstrated need justifies it — never speculatively.

### Shared Feature Matrix

| Feature | Web | Mobile | Notes |
|---|---|---|---|
| Marketplace discovery & ordering | Yes | Yes | Identical Customer experience, per [Marketplace Overview](#marketplace-overview) |
| POS / Offline POS | Yes | Yes | Mobile is the primary counter-side device for most Micro/Small Businesses; Web POS serves desk-based setups |
| Merchant Dashboard (Products, Inventory, Orders) | Yes | Yes (core subset) | Full depth on Web; Mobile prioritizes on-the-go essentials (Order status, low-stock alerts, quick actions) |
| Analytics & Reports | Yes | Yes (summary view) | Deep, tabular Reports are a Web-first experience; Mobile surfaces the same data as at-a-glance summaries |
| Delivery / Rider experience | No | Yes | Mobile-only — a Rider's job is inherently mobile |
| Admin Console | Yes | No (MVP) | Administrator/Super Administrator tooling is desk-based work at this stage; revisited under [Platform Roadmap](#product-roadmap-overview) if a real need emerges |
| CRM / Marketing | Yes | Yes (core subset) | Same pattern as Merchant Dashboard |

## Product Features

MoSCoW prioritization for the Butuan City launch:

### Must Have
- Merchant storefront creation and product listing
- Consumer discovery and ordering
- Offline-capable POS for in-person sales
- Inventory tracking tied to both POS and marketplace orders
- Order lifecycle tracking (placed → fulfilled)
- Basic delivery assignment and tracking for riders
- Core payments (accept payment for an order)
- Merchant onboarding and identity verification
- Basic notifications (order, delivery, payment events)
- Platform administrator tools for support and moderation

### Should Have
- Basic analytics for merchants (sales trends, top products)
- Store employee roles with scoped access
- Customer reviews and merchant ratings
- Basic CRM (repeat customer recognition)
- Warehouse stock-movement tracking for multi-location merchants

### Could Have
- Supplier-facing demand visibility and ordering
- Marketing tools (promotions, repeat-customer campaigns)
- Advanced analytics and forecasting
- Multi-location merchant management

### Won't Have (MVP)
- AI-driven features of any kind
- Multi-region operations beyond Butuan City
- Complex financing, credit, or lending products
- Marketplace advertising/ad-auction systems
- Deep third-party integrations beyond what fulfillment requires

## MVP Definition

The Butuan City MVP is the smallest product that lets a real merchant run their real business on eBalangay end-to-end, and a real customer complete a real purchase end-to-end, without the merchant needing any other tool to do so. Concretely, the MVP must let a merchant: register and get verified, list products, track inventory, sell both online and at the counter (including offline), receive and fulfill orders, get paid, and get goods to a customer via a rider. It must let a customer: discover a nearby merchant, place an order, pay, and receive it. Anything not required for that end-to-end loop is deferred — see [Out of Scope](#out-of-scope). This is the "ruthless" cut required to honor [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables): reliability and trust in one city before reach.

## Out of Scope

Explicitly excluded from MVP, and why:

| Excluded | Why |
|---|---|
| AI features | Not required for the core loop to work; premature complexity risks the reliability bar |
| Expansion beyond Butuan | Violates the sequencing in [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy) |
| Lending / financing products | Introduces regulatory and risk complexity disproportionate to MVP needs |
| Advertising / ad-auction marketplace | Adds monetization complexity before core trust is established |
| Deep supplier automation | Supplier visibility is Should/Could Have; full automation is not needed to prove the model |
| Multi-location enterprise tooling | Medium-business depth can follow after single-location trust is proven |

## User Journeys

### Consumer Journey
```mermaid
flowchart LR
    A[Open Consumer App] --> B[Discover Nearby Merchant]
    B --> C[Browse Products]
    C --> D[Place Order]
    D --> E[Pay]
    E --> F[Track Delivery]
    F --> G[Receive Order]
    G --> H[Rate Merchant]
```

### Merchant Journey
```mermaid
flowchart LR
    A[Register & Get Verified] --> B[Set Up Storefront]
    B --> C[List Products & Stock]
    C --> D[Receive Orders - Online & POS]
    D --> E[Fulfill Orders]
    E --> F[Get Paid]
    F --> G[Review Sales via Analytics]
```

### Order Journey
```mermaid
flowchart LR
    A[Order Placed] --> B[Payment Confirmed]
    B --> C[Merchant Accepts]
    C --> D[Order Prepared]
    D --> E[Assigned to Rider]
    E --> F[Delivered]
    F --> G[Order Closed]
```

### Delivery Journey
```mermaid
flowchart LR
    A[Delivery Request Created] --> B[Rider Assigned]
    B --> C[Rider Picks Up from Merchant]
    C --> D[Rider En Route]
    D --> E[Delivered to Customer]
    E --> F[Delivery Confirmed & Rider Paid]
```

### Inventory Journey
```mermaid
flowchart LR
    A[Stock Received] --> B[Stock Recorded]
    B --> C[Sale via POS or Marketplace]
    C --> D[Stock Automatically Decremented]
    D --> E[Low-Stock Alert if Needed]
    E --> F[Restock]
```

### Offline POS Journey
```mermaid
flowchart LR
    A[Connectivity Lost] --> B[Sale Recorded Locally]
    B --> C[Stock Updated Locally]
    C --> D[Connectivity Restored]
    D --> E[Sale & Stock Synced to Platform]
    E --> F[Conflicts Reconciled if Any]
```

## Product Workflows

- **Marketplace Workflow:** Merchant lists product → product becomes discoverable → customer browses/searches → customer selects and orders.
- **Checkout Workflow:** Cart reviewed → delivery or pickup selected → payment method chosen → order confirmed.
- **Payment Workflow:** Payment initiated → payment confirmed → funds held/settled → merchant payout scheduled.
- **Delivery Workflow:** Order ready → rider matched → pickup → transit → drop-off → confirmation.
- **Merchant Onboarding:** Business info submitted → identity/business verification → storefront setup → first product listed → ready to sell.
- **Customer Registration:** Basic info submitted → identity confirmed (lightweight) → profile ready to order.
- **Store Registration:** Storefront details submitted → location and category set → visible in hyperlocal discovery.
- **Inventory Management:** Stock entered → stock adjusted by sales/restocks → low-stock alerts → reconciliation.
- **Order Fulfillment:** Order accepted → prepared → handed to rider or ready for pickup → completed.

## Functional Requirements

Organized by module; requirements state *what the module must do*, not how.

**Consumer App:** must support discovery by proximity/category, product browsing, ordering, payment, order tracking, and rating merchants.

**Merchant Dashboard:** must provide a single place to manage storefront, products, inventory, orders, payments, and basic analytics.

**Inventory:** must reflect real-time stock across both POS and marketplace channels, and must never allow silent overselling.

**Products:** must let a merchant create, edit, and organize listings with price and availability.

**Orders:** must track an order through every state from placement to completion and expose that state to relevant actors.

**Delivery:** must match ready orders to available riders and track delivery status to completion.

**Payments:** must confirm payment before order fulfillment proceeds and must make merchant payout status visible.

**Analytics:** must surface sales trends and top-performing products in terms a non-technical merchant can act on.

**Notifications:** must alert each actor only to events relevant to their role, in a timely manner.

**POS:** must allow a merchant to record an in-person sale in as few steps as possible.

**Offline POS:** must allow full sale recording with no connectivity and must reconcile automatically once connectivity returns.

**CRM:** must recognize repeat customers and surface that recognition to the merchant.

**Marketing:** must let a merchant reach past customers with an offer or update.

**Warehouse:** must track stock movement in and out of a storage point with discrepancy visibility.

**Supplier:** must give a supplier visibility into merchant demand and a way to confirm fulfillment.

**Admin:** must give platform staff visibility into merchant/customer/rider issues and tools to resolve them.

**Super Admin:** must give ultimate stewards policy-level control and cross-market oversight.

## Non-Functional Requirements

| Requirement | Standard |
|---|---|
| Performance | Core actions (browse, order, POS sale) must feel instantaneous on modest devices and modest connections |
| Availability | Core merchant selling capability must remain available even during backend or connectivity disruption (via [Offline POS](#core-product-modules)) |
| Accessibility | Usable by owners across literacy, language comfort, and technical familiarity levels — see [00-VISION.md § Guiding Principles](00-VISION.md#guiding-principles) |
| Reliability | A lost sale or corrupted stock record is treated as a critical failure, not a minor bug |
| Scalability | Product design must extend from one city to national scale without a fundamental redesign |
| Security | Merchant, customer, and payment data are handled to the highest available standard at every stage, MVP included |
| Offline Capability | Core selling and stock-tracking workflows function fully without connectivity |
| Localization | Product language and conventions must fit Butuan/Caraga norms first, expanding deliberately, not assuming Metro Manila or foreign defaults |
| Maintainability | Product scope is kept deliberately minimal at each stage so the system remains understandable as it grows |
| Observability | Platform Administrators and Super Administrators must be able to see market health, not just individual transactions |

## Product Constraints

| Constraint | Description |
|---|---|
| Budget | Early-stage resourcing requires ruthless scope discipline; see [MVP Definition](#mvp-definition) |
| Team Size | A small team must be able to reason about the entire MVP; scope is bounded accordingly |
| Technology | No premature technology commitments in this document — technology choices belong in `ARCHITECTURE.md` and must serve, not drive, product decisions |
| Legal | Philippine business registration, payments, and data privacy regulations bound what can be built and how identity/payment flows must work |
| Operations | A single-city launch bounds the operational support model until trust and process are proven |

## Business Objectives

- **Short-term:** Launch a reliable, trusted MVP in Butuan City with a meaningful base of active merchants and repeat customers.
- **Medium-term:** Achieve regional density across Caraga sufficient to demonstrate durable network effects between merchants, riders, and customers.
- **Long-term:** Become the default digital operating system for Philippine MSMEs nationwide, per [00-VISION.md § Vision](00-VISION.md#vision).

## Success Metrics

**North Star Metric:** Number of merchants actively and reliably running their core sales operations (online and offline) through eBalangay.

| Category | Metrics |
|---|---|
| Merchant Growth | Active merchants, merchant activation rate, merchant retention |
| Customer Growth | Active customers, repeat purchase rate |
| Revenue | Transaction volume, take-rate revenue |
| Retention | Merchant and customer month-over-month retention |
| Orders | Orders placed, order completion rate, order fulfillment time |
| Operational Metrics | Offline-to-online sync success rate, dispute resolution time, delivery success rate |

## Product Roadmap Overview

Roadmap phases follow the sequencing defined in [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy) and are described here only in terms of intent, not technology or dates:

1. **Prove (Butuan):** Establish the MVP loop end-to-end and prove merchant and customer trust.
2. **Densify (Caraga):** Extend proven trust regionally, deepening module capability (CRM, marketing, supplier tools) as merchant sophistication grows.
3. **Scale (Mindanao):** Prove the model holds across more diverse local economies and infrastructure conditions.
4. **Unify (Philippines):** Operate as the national MSME operating system, with AI and advanced modules layered onto a proven foundation.

### Platform Roadmap

Platform expansion follows its own progressive-rollout discipline, layered onto — never ahead of — the geographic staging above:

| Stage | Platform Focus |
|---|---|
| Prove (Butuan) | Web and Mobile launch together, since Offline POS (Mobile-first counter use) and Delivery (Rider, Mobile-only) are both MVP-critical per [MVP Definition](#mvp-definition) — Mobile was never a "phase two" platform |
| Densify (Caraga) | Deepen Mobile parity with Web (per [Shared Feature Matrix](#platform-strategy)) as regional Merchant sophistication grows |
| Scale (Mindanao) | Evaluate Future Desktop and Partner API demand as Medium Business density increases across a more diverse set of local economies |
| Unify (Philippines) | Public API and further platform expansion considered only once national trust is established, per [00-VISION.md § Long-Term Strategy](00-VISION.md#long-term-strategy) |

## Feature Prioritization Framework

Every proposed feature — at any stage — is evaluated through two lenses:

- **MoSCoW**, to determine whether a feature belongs in the current stage's scope at all (see [Product Features](#product-features)).
- **RICE** (Reach, Impact, Confidence, Effort), to rank Should/Could-Have candidates against each other once MVP-critical scope is settled.

A feature only reaches a RICE ranking exercise after passing a prior test: does it serve the [Mission](00-VISION.md#mission) and does it not violate a [Non-Negotiable](00-VISION.md#non-negotiables)? Features that fail this test are discarded before scoring, regardless of RICE score.

## Risks

| Category | Risk |
|---|---|
| Business | Merchant trust fails to build fast enough to reach sustainable density in Butuan |
| Product | Scope creep dilutes the MVP before the core loop is proven |
| Competition | A well-capitalized generalist platform enters the region before eBalangay establishes trust |
| Technology | Offline-to-online reconciliation proves harder to make reliable than assumed |
| Operations | Support and moderation capacity fails to keep pace with early merchant growth |

## Assumptions

- Butuan City merchants are willing to adopt a new digital tool if it is affordable and reduces real daily friction.
- Connectivity gaps are common enough to make offline capability a genuine requirement, not a nice-to-have.
- Delivery riders are available and interested in platform-mediated work in the launch market.
- Trust and reputation, once established locally, transfer credibly as the platform expands regionally.
- Regulatory environment for MSME digital commerce and payments remains materially stable in the near term.

## Product Glossary

| Term | Definition |
|---|---|
| MSME | Micro, Small, and Medium Enterprise |
| MVP | Minimum Viable Product — the smallest complete version of eBalangay for Butuan City launch |
| Offline POS | Point-of-sale capability that functions fully without connectivity and syncs once restored |
| Hyperlocal | Discovery and fulfillment anchored to physical proximity between merchant and customer |
| MoSCoW | Prioritization framework: Must, Should, Could, Won't have |
| RICE | Prioritization scoring: Reach, Impact, Confidence, Effort |
| Storefront | A merchant's presented identity and catalog within the marketplace |
| Fulfillment | The process of completing an order from acceptance to delivery/pickup |

## Conclusion

eBalangay's product strategy is disciplined sequencing in service of a ten-year mission: prove one deep, trusted loop in one city, resist the urge to build broad before it is earned, and let every module, feature, and roadmap phase trace directly back to [00-VISION.md](00-VISION.md). This document is the permanent Product Bible — it should be revised as the product evolves, but never contradicted, and it is the reference point every future engineering, design, and business decision must reconcile with.
