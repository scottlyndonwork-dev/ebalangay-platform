# 06-ROADMAP.md

**eBalangay — Product & Engineering Roadmap**

> This is the master execution plan for building eBalangay. It is subordinate to [00-VISION.md](00-VISION.md) through [15-GLOSSARY.md](15-GLOSSARY.md) for *why*, *what*, and *how* the platform is built — this document defines **when**, **in what order**, and **under what evidence** eBalangay moves from Butuan City to a national, multi-platform ecosystem.
>
> **Note on source documents:** `07-DECISIONS.md` (the platform's Architecture Decision Record log) is referenced throughout this roadmap as a forward reference — it does not yet exist as an authored document, the same way `09-SECURITY.md` and this document were once forward-referenced in [00-VISION.md](00-VISION.md) before they were written. Every named Architecture Decision below lives in its originating document today ([02-ARCHITECTURE.md](02-ARCHITECTURE.md), [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md), etc.) and will be indexed in `07-DECISIONS.md` once it is authored — this roadmap does not invent decisions attributed to it.
>
> This document contains **no implementation code, no GitHub Issues, and no sprint-by-sprint task lists** — only strategic execution planning.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Roadmap Philosophy](#roadmap-philosophy)
3. [Guiding Principles](#guiding-principles)
4. [Product Vision Timeline](#product-vision-timeline)
5. [Release Strategy](#release-strategy)
6. [Development Phases](#development-phases)
7. [Dependencies](#dependencies)
8. [Milestones](#milestones)
9. [Risks](#risks)
10. [Resource Planning](#resource-planning)
11. [Success Metrics](#success-metrics)
12. [Release Readiness](#release-readiness)
13. [Go/No-Go Criteria](#gono-go-criteria)
14. [Change Management](#change-management)
15. [Future Evolution](#future-evolution)

---

## Executive Summary

eBalangay is built in the same sequence its Vision demands: prove trust in one city before extending reach, and extend reach before extending breadth, per [00-VISION.md § Long-Term Strategy](00-VISION.md#long-term-strategy). This roadmap translates that principle into nine concrete Development Phases — Foundation through Platform Expansion — each with its own success criteria, dependencies, and Go/No-Go gate. It exists so that "what do we build next and why" is never answered from memory or momentum, but from evidence: a phase does not begin until the prior phase has proven itself, and a feature does not enter a phase unless it is traceable to [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) or [01-PRODUCT.md § Product Features](01-PRODUCT.md#product-features).

## Roadmap Philosophy

| Principle | Application |
|---|---|
| MVP First | Phase 0–5 exist solely to reach the end-to-end loop defined in [01-PRODUCT.md § MVP Definition](01-PRODUCT.md#mvp-definition) — nothing in those phases exists to impress, only to prove the loop works |
| Incremental Delivery | Every phase ships a working, usable increment — never a multi-month "big bang" release with no intermediate validation point |
| Continuous Improvement | Every release feeds [11-TESTING.md § Testing Metrics — Defect Escape Rate](11-TESTING.md#testing-metrics) and this roadmap's own [Change Management](#change-management) process; the roadmap is a living document, not a fixed plan carved in at Phase 0 |
| Risk Reduction | The riskiest, least-proven assumptions (Offline POS reliability, Merchant trust, Rider availability) are tested earliest, in Phase 0–4, not deferred to later phases where a wrong assumption is more expensive to unwind |
| Business Value Driven Development | Every phase is justified by Business Value and Technical Value explicitly, per the [Development Phases](#development-phases) format — a phase that cannot state its Business Value does not belong on this roadmap |

## Guiding Principles

| Principle | What It Means for Sequencing |
|---|---|
| Build Small | Each phase's scope is the smallest slice that produces a testable, valuable increment — consistent with [01-PRODUCT.md § MVP Definition](01-PRODUCT.md#mvp-definition)'s "ruthless" cut |
| Validate Early | Real Merchant and Customer usage in Butuan (Phase 1–5) validates assumptions before Caraga-stage expansion (Phase 8) is even considered |
| Automate Continuously | [11-TESTING.md § CI/CD Testing Pipeline](11-TESTING.md#cicd-testing-pipeline) and [10-DEPLOYMENT.md § CI/CD Strategy](10-DEPLOYMENT.md#cicd-strategy) run from Phase 0 onward — automation is Foundation-phase work, not a later cleanup task |
| Security by Design | [09-SECURITY.md](09-SECURITY.md) controls are built into each phase that touches Identity, Payments, or Mobile — never retrofitted after a phase ships |
| Quality First | [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done) gates every phase's exit criteria; no phase is "done" on functionality alone |
| API First | [04-API.md](04-API.md)'s platform-independent contract is built once per capability and consumed by every client — no phase builds a client-specific endpoint |
| Offline First | Phase 4 (Delivery) and Phase 5 (POS) are sequenced early specifically because Offline capability is a Non-Negotiable per [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables), not a nice-to-have layered on later |
| Platform First | Web and Mobile are built together from Phase 0, per [01-PRODUCT.md § Platform Roadmap](01-PRODUCT.md#product-roadmap-overview) — see the callout in [Phase 0](#phase-0--foundation) explaining how this reconciles with Phase 6's later, fuller Mobile scope |

---

## Product Vision Timeline

```mermaid
timeline
    title eBalangay Product Vision Timeline
    Foundation & Core Platform : Phase 0-3 — Butuan, internal + Alpha
    MVP (Butuan Launch) : Phase 4-5 — Delivery + POS complete, Closed Beta
    Public Launch (Butuan GA) : Phase 6-7 — Mobile app maturity, Growth features, Open Beta to GA
    Regional Expansion (Caraga) : Phase 8 (Stage 1) — Additional cities within Caraga
    Nationwide Expansion (Mindanao, Philippines) : Phase 8 (Stage 2-3) — Partner/Public APIs, AI Features
```

> **Callout:** This timeline is intentionally undated. Per [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy), "no stage is entered until the prior stage's trust and reliability bar is met" — a calendar date would imply a commitment this roadmap deliberately does not make. See [Go/No-Go Criteria](#gono-go-criteria) for what actually gates progression.

## Release Strategy

| Stage | Purpose | Audience |
|---|---|---|
| Internal Development | Engineering builds and self-tests each phase's increment | Engineering team only |
| Alpha | First end-to-end validation of a phase's increment in a Staging-equivalent environment | Engineering + Product, no external users |
| Closed Beta | Real Merchants and Customers in Butuan use the platform under direct support, per [10-DEPLOYMENT.md § Environment Strategy](10-DEPLOYMENT.md#environment-strategy) | A small, hand-selected group of Butuan Merchants/Customers |
| Open Beta | Expanded Butuan availability, still with close monitoring | Any Butuan Merchant/Customer who opts in |
| MVP | The complete end-to-end loop in [01-PRODUCT.md § MVP Definition](01-PRODUCT.md#mvp-definition) is live and reliable | Butuan City, general availability within the launch market |
| General Availability (GA) | Full Phase 0–7 scope stable, supported, and observable per [11-TESTING.md](11-TESTING.md) and [10-DEPLOYMENT.md § Monitoring Strategy](10-DEPLOYMENT.md#monitoring-strategy) | Butuan City, unrestricted |
| Version 2 | Phase 8 capability (regional/nationwide expansion, Partner/Public APIs, AI) begins layering onto a proven GA foundation | Caraga and beyond, per [Go/No-Go Criteria](#gono-go-criteria) |
| Long-Term Evolution | Continuous, additive evolution per [Future Evolution](#future-evolution) | Philippines-wide |

---

## Development Phases

> Every phase states **WHY**, **Business Value**, **Technical Value**, **Dependencies**, **Risks**, and **Success/Exit Criteria** — no phase is included on faith.

### Phase 0 — Foundation

| Field | Detail |
|---|---|
| Scope | Repository (monorepo per [14-CODING-STANDARDS.md § Repository Standards](14-CODING-STANDARDS.md#repository-standards)), Infrastructure ([10-DEPLOYMENT.md](10-DEPLOYMENT.md)), Authentication ([09-SECURITY.md § Authentication Strategy](09-SECURITY.md#authentication-strategy)), Shared Packages ([02-ARCHITECTURE.md § Shared Package Architecture](02-ARCHITECTURE.md#shared-package-architecture)), CI/CD ([11-TESTING.md § CI/CD Testing Pipeline](11-TESTING.md#cicd-testing-pipeline)), Developer Tooling |
| WHY | Every later phase depends on these foundations existing correctly once — rebuilding them mid-flight (e.g., retrofitting a monorepo after apps already diverged) is far more expensive than building them first |
| Business Value | None directly customer-visible; this phase is what makes every subsequent phase's business value deliverable at all |
| Technical Value | Establishes the Modular Monolith, Bounded Context boundaries, and shared-package discipline that every later phase's velocity depends on |
| Dependencies | None — this is the root of the [Dependencies](#dependencies) graph |
| Risks | Under-investing here compounds into every later phase; over-investing (building for scale not yet needed) violates [Guiding Principles § Build Small](#guiding-principles) |
| Success Criteria | A "hello world" change can be made, tested, and deployed through the full CI/CD pipeline to Staging with no manual step |
| Exit Criteria | `apps/web`, `apps/api`, `apps/mobile` scaffolds exist; `packages/api-client`, `auth`, `types`, `validation` exist and are consumed by at least a placeholder screen on both Web and Mobile; Authentication works end-to-end for one actor type |

> **Callout — Reconciling "Platform First" with Phase 6:** Web and Mobile app *scaffolds* are established in Phase 0, and Mobile's Offline/Rider-critical capability ships as early as Phase 4–5 — Mobile is never absent. Phase 6 ("Mobile Applications") is not "when Mobile begins"; it is when the Consumer and Merchant mobile experience reaches full feature parity and a dedicated app-store presence, once the underlying Web-proven capability is mature enough to be worth replicating natively in full. See [Phase 6](#phase-6--mobile-application-maturity).

### Phase 1 — Core Platform

| Field | Detail |
|---|---|
| Scope | Identity, Merchants, Stores, Catalog, Inventory, Customers, Orders, Basic Dashboard |
| WHY | This is the minimum set of Bounded Contexts (per [02-ARCHITECTURE.md § Bounded Contexts](02-ARCHITECTURE.md#bounded-contexts)) needed for a Merchant to exist, list a Product, and a Customer to see it |
| Business Value | First moment a real Merchant can create a Store and be discoverable — the earliest point Butuan MSMEs can start experiencing the product |
| Technical Value | Proves the Identity, Merchant, Catalog, and Inventory modules and their schema boundaries per [03-DATABASE.md § Schema Organization](03-DATABASE.md#schema-organization) |
| Dependencies | Phase 0 complete |
| Risks | Merchant Approval (MERCH-001) friction discourages early adopters if verification is too heavy for this stage |
| Success Criteria | A Merchant can register, get Approved, create a Store, and list a Product visible to a Customer |
| Exit Criteria | STORE-001 through STORE-005 and PROD-001 through PROD-006 pass their [11-TESTING.md](11-TESTING.md) Rule ID coverage requirement |

### Phase 2 — Commerce

| Field | Detail |
|---|---|
| Scope | Shopping Cart, Checkout, Payments, Coupons, Reviews, Notifications |
| WHY | Phase 1 makes a Merchant discoverable; Phase 2 makes them able to actually transact — the point at which eBalangay becomes a commerce platform, not a directory |
| Business Value | First real Order and Payment — the first Peso moved through the platform |
| Technical Value | Proves the Orders and Payments Bounded Contexts, including the single-gateway PayMongo integration per [09-SECURITY.md § Payment Security](09-SECURITY.md#payment-security) |
| Dependencies | Phase 1 complete |
| Risks | Payment reliability issues here directly damage the trust [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) protects — this phase gets the strictest [11-TESTING.md § Payment Testing](11-TESTING.md#payment-testing) scrutiny of any phase to this point |
| Success Criteria | A Customer completes a real, paid Order end-to-end via GCash or Maya |
| Exit Criteria | Full [Order Lifecycle](13-BUSINESS-RULES.md#state-machines) and [Payment Lifecycle](13-BUSINESS-RULES.md#state-machines) state coverage passes; zero Payment/Order total mismatch across test runs |

### Phase 3 — Operations

| Field | Detail |
|---|---|
| Scope | Warehouse, Suppliers, Purchase Orders, Inventory Transfers, Reports, Analytics |
| WHY | Once Merchants are transacting (Phase 2), they need operational depth to run a real business, not just sell one item at a time |
| Business Value | Serves the Small/Medium Business segment in [01-PRODUCT.md § Customer Segments](01-PRODUCT.md#customer-segments) whose needs exceed single-location, single-supplier simplicity |
| Technical Value | Proves the Inventory module's Warehouse/Supplier/Purchase Order extensions (INV-006 through INV-009) and the Reporting Bounded Context |
| Dependencies | Phase 1–2 complete |
| Risks | Scope creep — Supplier automation depth is explicitly Could-Have per [01-PRODUCT.md § Product Features](01-PRODUCT.md#product-features); this phase must resist over-building here |
| Success Criteria | A Merchant with more than one Branch/Warehouse can transfer stock and see it reflected accurately across locations |
| Exit Criteria | INV-006–009 Rule ID coverage passes; Sales/Inventory/Financial Reports (REP-001–003) reconcile against underlying Order/Payment/Inventory records |

### Phase 4 — Delivery

| Field | Detail |
|---|---|
| Scope | Rider Portal, Delivery Assignment, Tracking, Proof of Delivery, Offline Delivery Support |
| WHY | Sequenced deliberately early (not after Growth features) because Delivery is the other half of the Offline-First Non-Negotiable, and because the Rider experience is Mobile-only by nature per [01-PRODUCT.md § Shared Feature Matrix](01-PRODUCT.md#platform-strategy) |
| Business Value | Closes the commerce loop end-to-end — an Order isn't real to a Customer until it arrives |
| Technical Value | Proves the Delivery Bounded Context and the minimal Mobile (Rider) app surface established in Phase 0 |
| Dependencies | Phase 2 complete (an Order must exist to deliver) |
| Risks | Rider availability/participation in the launch market is an explicit Assumption in [01-PRODUCT.md § Assumptions](01-PRODUCT.md#assumptions) — this phase is where that assumption is tested for real |
| Success Criteria | A Rider accepts, completes, and gets paid for a real Delivery, including a failed-attempt/redelivery path |
| Exit Criteria | DEL-001–006 Rule ID coverage passes, including [11-TESTING.md § Offline-First Testing](11-TESTING.md#offline-first-testing)'s Rider offline-resilience scenario |

### Phase 5 — POS

| Field | Detail |
|---|---|
| Scope | Offline POS, Receipt Printing, Cash Drawer Support, Inventory Synchronization, Shift Management |
| WHY | Sequenced immediately alongside Delivery because Offline POS is the single feature [09-SECURITY.md § Mobile Security](09-SECURITY.md#mobile-security) and [11-TESTING.md § Offline-First Testing](11-TESTING.md#offline-first-testing) treat as highest-stakes — it must be proven before the platform claims MVP status |
| Business Value | Serves the Micro Business persona (Nanay Elena, per [01-PRODUCT.md § User Personas](01-PRODUCT.md#user-personas)) directly — counter-side selling with zero dependency on connectivity |
| Technical Value | Proves the full Offline-First Strategy end-to-end: local queue, Synchronization, conflict surfacing, per [02-ARCHITECTURE.md § Offline-First Strategy](02-ARCHITECTURE.md#offline-first-strategy) |
| Dependencies | Phase 1 (Inventory/Products) complete |
| Risks | [01-PRODUCT.md § Risks — Technology](01-PRODUCT.md#risks) names offline-to-online reconciliation as the platform's single hardest technical risk; this phase is where it is either proven or the roadmap pauses |
| Success Criteria | A sale recorded fully offline reconciles correctly on reconnect, with zero lost sales across the full [11-TESTING.md § Offline-First Testing](11-TESTING.md#offline-first-testing) scenario suite |
| Exit Criteria | POS-001–005 Rule ID coverage passes; **this is the phase that completes the [01-PRODUCT.md § MVP Definition](01-PRODUCT.md#mvp-definition) end-to-end loop** — MVP release readiness is evaluated immediately after this phase's exit |

> **Callout — MVP Achieved:** After Phase 5, eBalangay satisfies [01-PRODUCT.md § MVP Definition](01-PRODUCT.md#mvp-definition) in full: a Merchant can register, list, sell online and offline, fulfill, and get paid; a Customer can discover, order, pay, and receive. This is the first point at which [Go/No-Go Criteria](#gono-go-criteria) permit a General Availability release in Butuan.

### Phase 6 — Mobile Application Maturity

| Field | Detail |
|---|---|
| Scope | Consumer App (full parity), Merchant App (full parity), Rider App (maturity beyond Phase 4's minimum), Offline Features (expanded), Push Notifications, Location Services |
| WHY | Phases 0–5 shipped the *minimum necessary* Mobile surfaces (Rider in Phase 4, POS-capable Mobile in Phase 5); this phase invests in full Consumer and Merchant feature parity between Web and Mobile now that the underlying capability is proven stable on Web, per [01-PRODUCT.md § Shared Feature Matrix](01-PRODUCT.md#platform-strategy) |
| Business Value | Meets Customers and Merchants where they actually are — a phone, not a desk — for the full breadth of the product, not just POS/Delivery |
| Technical Value | Exercises [14-CODING-STANDARDS.md § React Native & Expo Standards](14-CODING-STANDARDS.md#react-native--expo-standards) across the full [Shared Feature Matrix](01-PRODUCT.md#platform-strategy), not just the Offline-critical subset |
| Dependencies | Phase 1–5 complete on Web (the capability being brought to full Mobile parity must already exist and be proven) |
| Risks | Device fragmentation across the low-to-mid-range Android class named in [11-TESTING.md § Mobile Testing](11-TESTING.md#mobile-testing) |
| Success Criteria | A Merchant can run their entire Phase 1–5 workflow from Mobile alone, with no forced trip to Web |
| Exit Criteria | [Shared Feature Matrix](01-PRODUCT.md#platform-strategy) shows Mobile parity for every row marked "Yes"; [11-TESTING.md § Mobile Testing](11-TESTING.md#mobile-testing) success criteria met |

### Phase 7 — Growth

| Field | Detail |
|---|---|
| Scope | CRM, Marketing, Loyalty, Recommendations, Advanced Analytics |
| WHY | Deferred until this phase deliberately — these are Should-Have/Could-Have per [01-PRODUCT.md § Product Features](01-PRODUCT.md#product-features), valuable only once a base of retained Merchants and Customers exists to grow |
| Business Value | Increases retention and repeat usage — the metrics in [01-PRODUCT.md § Success Metrics](01-PRODUCT.md#success-metrics) under Retention and Customer Growth |
| Technical Value | Proves the CRM and Marketing Bounded Contexts, including the Discount/Promotion precedence rule (ORD-008) |
| Dependencies | Phase 2 (Orders/Payments) and Phase 6 (full platform reach) complete |
| Risks | "Recommendations" brushes against the Future AI Strategic Pillar per [00-VISION.md § Strategic Pillars](00-VISION.md#strategic-pillars) — must stay scoped to rules-based logic here, not drift into unscoped AI work reserved for Phase 8 |
| Success Criteria | A measurable lift in repeat-purchase rate attributable to a Loyalty or Marketing feature |
| Exit Criteria | CRM-001–003 and MKT-001–003 Rule ID coverage passes |

### Phase 8 — Platform Expansion

| Field | Detail |
|---|---|
| Scope | Additional Cities, Additional Regions, Partner APIs, Public APIs, AI Features, Future Services |
| WHY | This phase is the direct operational execution of [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy) — it does not begin until Butuan's GA has proven the reliability and trust bar the Vision requires |
| Business Value | This is where eBalangay becomes, in fact, the Digital Operating System for Philippine MSMEs, not just for Butuan City |
| Technical Value | Exercises [02-ARCHITECTURE.md § Scalability Strategy](02-ARCHITECTURE.md#scalability-strategy), [03-DATABASE.md § Multi-City Scaling Strategy](03-DATABASE.md#multi-city-scaling-strategy), and [10-DEPLOYMENT.md § Multi-City Expansion Strategy](10-DEPLOYMENT.md#multi-city-expansion-strategy) — all three were designed for this phase from the start |
| Dependencies | Phase 0–7 GA, sustained, in Butuan |
| Risks | The full [Long-Term Risks](00-VISION.md#long-term-risks) set — competition, regulatory shifts, talent concentration — becomes live risk at this phase, not theoretical |
| Success Criteria | Caraga-stage density and network effects per [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy) are demonstrated before Mindanao-stage expansion is even evaluated |
| Exit Criteria | This phase does not "exit" — it is Long-Term Evolution, per [Future Evolution](#future-evolution); its internal stages (Caraga → Mindanao → Philippines) each have their own Go/No-Go gate, per [Go/No-Go Criteria](#gono-go-criteria) |

---

## Dependencies

```mermaid
flowchart TD
    P0[Phase 0: Foundation] --> P1[Phase 1: Core Platform]
    P1 --> P2[Phase 2: Commerce]
    P1 --> P3[Phase 3: Operations]
    P2 --> P4[Phase 4: Delivery]
    P1 --> P5[Phase 5: POS]
    P4 --> MVP{MVP Complete}
    P5 --> MVP
    MVP --> P6[Phase 6: Mobile Application Maturity]
    P2 --> P7[Phase 7: Growth]
    P6 --> P7
    P7 --> P8[Phase 8: Platform Expansion]
    P3 -.->|operational depth feeds| P7
```

| Phase | Hard Dependency | Soft/Parallel-Capable With |
|---|---|---|
| 0 | None | — |
| 1 | Phase 0 | — |
| 2 | Phase 1 | Phase 3 (can run in parallel once Phase 1 exits) |
| 3 | Phase 1 | Phase 2 |
| 4 | Phase 2 | Phase 5 |
| 5 | Phase 1 | Phase 4 |
| 6 | Phase 4 and 5 (MVP) | — |
| 7 | Phase 2 and 6 | Phase 3's operational depth strengthens Phase 7 but doesn't block it |
| 8 | Phase 0–7 sustained GA in Butuan | — |

---

## Milestones

| Milestone | Acceptance Criteria | Phase |
|---|---|---|
| First Merchant Approved | A real business completes MERCH-001 Approval end-to-end | 1 |
| First Product Discoverable | A Customer finds and views a real Product in the Marketplace | 1 |
| First Paid Order | A Customer completes a real GCash/Maya-paid Order | 2 |
| First Completed Delivery | A Rider completes a real Delivery with Proof of Delivery captured | 4 |
| First Offline Sale Reconciled | A POS sale recorded fully offline reconciles correctly on reconnect | 5 |
| MVP Declared | [01-PRODUCT.md § MVP Definition](01-PRODUCT.md#mvp-definition) satisfied end-to-end; [Go/No-Go Criteria](#gono-go-criteria) for GA met | 5 exit |
| Mobile Parity Achieved | [Shared Feature Matrix](01-PRODUCT.md#platform-strategy) fully satisfied on Mobile | 6 |
| Butuan GA | Sustained, reliable operation at General Availability per [Release Strategy](#release-strategy) | 6–7 |
| Caraga Expansion Approved | [Go/No-Go Criteria](#gono-go-criteria) for regional expansion met | 8 |

---

## Risks

| Category | Risk | Mitigation |
|---|---|---|
| Technical | Offline-to-online reconciliation proves harder than assumed (per [01-PRODUCT.md § Risks](01-PRODUCT.md#risks)) | Phase 5 is sequenced early specifically to surface this risk while it's still cheap to address; full [11-TESTING.md § Offline-First Testing](11-TESTING.md#offline-first-testing) coverage is an exit gate, not a nice-to-have |
| Business | Merchant trust fails to build fast enough in Butuan | [Release Strategy](#release-strategy)'s Closed Beta stage limits exposure until trust signals are positive before Open Beta/GA |
| Operational | Support/moderation capacity fails to keep pace with early growth | [Resource Planning](#resource-planning) ties team growth to phase progression, not to organic growth alone |
| Security | Payment or Identity compromise | Phase 2 and Phase 0 respectively receive the full [09-SECURITY.md](09-SECURITY.md) control set before any real money or credential moves through the system |
| Scaling | Multi-city data/administrative scoping (Market/Region) is under-tested before Phase 8 | Phase 8's Exit Criteria explicitly require Caraga-stage validation of [03-DATABASE.md § Multi-City Scaling Strategy](03-DATABASE.md#multi-city-scaling-strategy) before Mindanao is considered |

### Risk Matrix

| Risk | Likelihood | Impact | Priority |
|---|---|---|---|
| Offline reconciliation failure | Medium | Critical | Highest — gates MVP |
| Payment integrity failure | Low | Critical | Highest — gates Phase 2 exit |
| Rider/Merchant adoption shortfall | Medium | High | High — monitored through Closed/Open Beta |
| Support capacity shortfall | Medium | Medium | Medium — resourced per [Resource Planning](#resource-planning) |
| Regional expansion premature | Low (if Go/No-Go followed) | High | High — enforced structurally via [Go/No-Go Criteria](#gono-go-criteria) |

---

## Resource Planning

| Team Stage | Recommended Composition | Phase Coverage |
|---|---|---|
| Solo Founder | One generalist covering Product, Engineering (full-stack), and early Support, leaning heavily on [05-CLAUDE.md](05-CLAUDE.md) and [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) discipline to maintain quality alone | Phase 0–1 |
| Small Team | 2–4 engineers (backend/Modular Monolith focus, frontend/Web+Mobile focus), one Product/Design generalist | Phase 1–5 |
| Growing Startup | Dedicated Backend, Frontend (Web), Mobile, QA, and one Platform Administrator/Support role; DevOps responsibility shared, not yet a dedicated hire | Phase 5–7 |
| Scale-up | Dedicated DevOps/SRE, Security lead, multiple Bounded-Context-owning engineering pods (per [02-ARCHITECTURE.md § Modular Monolith Structure](02-ARCHITECTURE.md#modular-monolith-structure)), regional Support/Administrator staffing per Market/Region | Phase 8 |

> **Callout:** Team growth is a *consequence* of phase progression and proven need, per [02-ARCHITECTURE.md § Cost Optimization](02-ARCHITECTURE.md#cost-optimization) — never hired ahead of the phase that justifies the role.

---

## Success Metrics

| Category | Metrics |
|---|---|
| Engineering KPIs | Build/Release Success Rate, Defect Escape Rate, MTTR/MTBF, per [11-TESTING.md § Testing Metrics](11-TESTING.md#testing-metrics) |
| Product KPIs | Feature adoption rate per phase, [Shared Feature Matrix](01-PRODUCT.md#platform-strategy) parity completion |
| Business KPIs | Active Merchants, Transaction Volume, Take-Rate Revenue, per [01-PRODUCT.md § Success Metrics](01-PRODUCT.md#success-metrics) |
| Operational KPIs | Offline-to-online sync success rate, dispute resolution time, delivery success rate, per [01-PRODUCT.md § Success Metrics](01-PRODUCT.md#success-metrics) |
| Customer KPIs | Repeat purchase rate, Customer retention, per [01-PRODUCT.md § Success Metrics](01-PRODUCT.md#success-metrics) |

**North Star Metric** (inherited from [01-PRODUCT.md § Success Metrics](01-PRODUCT.md#success-metrics)): the number of Merchants actively and reliably running their core sales operations, online and offline, through eBalangay. Every phase's success is ultimately measured against whether it moved this number, not whether it shipped on a date.

---

## Release Readiness

Each release stage inherits [11-TESTING.md § Release Readiness Checklist](11-TESTING.md#release-readiness-checklist) as its baseline; this table adds the stage-specific bar on top:

| Stage | Additional Readiness Bar |
|---|---|
| Alpha | Core happy-path of the phase's scope works end-to-end in Staging |
| Closed Beta | [11-TESTING.md § Smoke Testing Checklist](11-TESTING.md#smoke-testing-checklist) passes in Production with synthetic data; support runbook exists for the small beta group |
| Open Beta | [11-TESTING.md § Regression Testing Checklist](11-TESTING.md#regression-testing-checklist) passes; monitoring/alerting per [10-DEPLOYMENT.md § Monitoring Strategy](10-DEPLOYMENT.md#monitoring-strategy) is live |
| MVP / GA | [Go/No-Go Criteria](#gono-go-criteria) fully satisfied; [11-TESTING.md § Production Validation Checklist](11-TESTING.md#production-validation-checklist) passes post-deploy |
| Version 2 (Phase 8) | Butuan GA sustained for a defined stability period with no unresolved Critical/High bug, per [11-TESTING.md § Bug Classification](11-TESTING.md#bug-classification) |

---

## Go/No-Go Criteria

| Transition | Objective Criteria |
|---|---|
| Phase N → Phase N+1 | Phase N's Exit Criteria (per [Development Phases](#development-phases)) are met; no open Critical/High bug against Phase N's scope |
| Closed Beta → Open Beta | No unresolved Critical severity bug for a defined stability window; Merchant/Customer feedback shows no fundamental trust-breaking issue |
| MVP → General Availability | [01-PRODUCT.md § MVP Definition](01-PRODUCT.md#mvp-definition) end-to-end loop passes [11-TESTING.md § Production Validation Checklist](11-TESTING.md#production-validation-checklist); Offline POS zero-lost-sale criterion holds across a real-world stability window, not just test runs |
| Butuan GA → Caraga Expansion (Phase 8, Stage 1) | Sustained Merchant/Customer retention and repeat usage trend, per [Success Metrics](#success-metrics); support/moderation capacity confirmed sufficient, per [Resource Planning](#resource-planning) |
| Caraga → Mindanao (Phase 8, Stage 2) | Regional density and network effects demonstrated per [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy); Market/Region administrative scoping validated at real multi-region scale, per [03-DATABASE.md § Multi-City Scaling Strategy](03-DATABASE.md#multi-city-scaling-strategy) |
| Mindanao → Philippines (Phase 8, Stage 3) | Model proven to hold across diverse local economies and infrastructure conditions; no unresolved [00-VISION.md § Long-Term Risks](00-VISION.md#long-term-risks) actively undermining trust in an existing market |

> **Callout:** Every Go/No-Go gate above is a **quality and trust bar, never a calendar date** — consistent with [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy)'s explicit statement that "speed of expansion is always subordinate to quality of trust at the current stage."

---

## Change Management

A change to this roadmap — reordering phases, adding scope to a phase, or adjusting a Go/No-Go criterion — is evaluated against the same [Decision Framework](05-CLAUDE.md#decision-framework) used for engineering decisions: does it preserve Maintainability, does it respect proven Dependencies, and does it serve [00-VISION.md § Mission](00-VISION.md#mission) and [Non-Negotiables](00-VISION.md#non-negotiables)? A roadmap change that would skip a Go/No-Go gate, add scope not traceable to [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) or [01-PRODUCT.md § Product Features](01-PRODUCT.md#product-features), or compress a phase below its stated Exit Criteria requires explicit, documented justification — never a silent schedule-pressure shortcut. Approved roadmap decisions of lasting consequence are recorded in `07-DECISIONS.md` once that document exists, per this document's own header note.

## Future Evolution

This roadmap is a living document, revisited at every phase exit and every Go/No-Go decision — never fixed once at Phase 0 and followed blindly for years. As eBalangay moves through Phase 8's stages (Caraga → Mindanao → Philippines, per [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy)), new phases will be added to this document following the same format — WHY, Business Value, Technical Value, Dependencies, Risks, Success/Exit Criteria — never appended without it. Long-term, this roadmap's job is to keep translating [00-VISION.md](00-VISION.md)'s ten-year mission into the next provable increment, so that at any point in the platform's life, anyone can ask "why are we building this now, and how will we know it worked" and get a real, documented answer — not a guess.
