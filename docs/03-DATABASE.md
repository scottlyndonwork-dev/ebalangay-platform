# 03-DATABASE.md

**eBalangay — Master Database Architecture**

> This document is the permanent database blueprint for eBalangay. It is subordinate to [00-VISION.md](00-VISION.md), [01-PRODUCT.md](01-PRODUCT.md), [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), [15-GLOSSARY.md](15-GLOSSARY.md), and [02-ARCHITECTURE.md](02-ARCHITECTURE.md). Where an implementation disagrees with this document, this document is correct.
>
> This document contains **no SQL, no Prisma schema, and no migration files** — it is documentation of data architecture, standards, and rationale only. Concrete schema lives in code and must be derivable from, and consistent with, what is decided here.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Database Philosophy](#database-philosophy)
3. [Database Design Principles](#database-design-principles)
4. [Data Modeling Standards](#data-modeling-standards)
5. [Normalization Strategy](#normalization-strategy)
6. [Controlled Denormalization Strategy](#controlled-denormalization-strategy)
7. [Naming Conventions](#naming-conventions)
8. [UUID Strategy](#uuid-strategy)
9. [Schema Organization](#schema-organization)
10. [Entity Relationship Diagram](#entity-relationship-diagram)
11. [Domain Models](#domain-models)
12. [Relationship Rules](#relationship-rules)
13. [Indexing Strategy](#indexing-strategy)
14. [Constraints](#constraints)
15. [Soft Delete Strategy](#soft-delete-strategy)
16. [Audit Logging Strategy](#audit-logging-strategy)
17. [Data Retention Policy](#data-retention-policy)
18. [Partitioning Strategy](#partitioning-strategy)
19. [Replication Strategy](#replication-strategy)
20. [Backup Strategy](#backup-strategy)
21. [Disaster Recovery](#disaster-recovery)
22. [Migration Strategy](#migration-strategy)
23. [Multi-City Scaling Strategy](#multi-city-scaling-strategy)
24. [Performance Optimization](#performance-optimization)
25. [Query Optimization Guidelines](#query-optimization-guidelines)
26. [Data Integrity Rules](#data-integrity-rules)
27. [Security Considerations](#security-considerations)
28. [Database Monitoring](#database-monitoring)
29. [Client-Agnostic Design](#client-agnostic-design)
30. [Future Evolution](#future-evolution)

---

## Executive Summary

eBalangay's database is a single PostgreSQL instance, organized into schema-per-Bounded-Context boundaries that mirror [02-ARCHITECTURE.md § Bounded Contexts](02-ARCHITECTURE.md#bounded-contexts) exactly. This document defines how data is modeled, named, related, indexed, secured, and evolved so that the database remains a faithful, trustworthy record of [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) — never a place where business meaning is inferred or reverse-engineered from raw tables. **This schema is, and remains, entirely client-agnostic** — see [Client-Agnostic Design](#client-agnostic-design) for why eBalangay's expansion to Web, Mobile, and future Desktop clients (per [02-ARCHITECTURE.md § Mobile Architecture](02-ARCHITECTURE.md#mobile-architecture)) required zero database redesign.

## Database Philosophy

The database exists to make business truth durable, not to be clever. Every table must trace to an Entity, Aggregate, or Value Object named in [02-ARCHITECTURE.md § Domain-Driven Design](02-ARCHITECTURE.md#domain-driven-design), which in turn traces to a rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md). Schema design favors clarity and long-term evolvability over short-term convenience, consistent with the Modular Monolith's promise to remain extraction-ready (see [02-ARCHITECTURE.md § Future Evolution](02-ARCHITECTURE.md#future-evolution)).

## Database Design Principles

- **One schema per Bounded Context.** No table exists outside the ownership of exactly one module.
- **No cross-schema foreign keys except through explicitly shared identifiers.** Cross-module relationships are expressed via referenced IDs, not joined foreign keys that assume another module's internal structure.
- **Business rules are enforced as close to the data as safely possible**, using constraints where the rule is a hard invariant (e.g., non-negative Stock), and in the Domain layer where the rule requires business context (e.g., cancellation windows).
- **Every table is auditable.** If a table represents state that matters to a dispute (per [13-BUSINESS-RULES.md § Audit Requirements](13-BUSINESS-RULES.md#document-conventions)), its changes are logged.
- **Nothing is hard-deleted by default.** See [Soft Delete Strategy](#soft-delete-strategy).

## Data Modeling Standards

- Every table has a stable, immutable primary key (see [UUID Strategy](#uuid-strategy)) independent of any business-meaningful value (e.g., a Product's SKU is not its primary key).
- Every table records `created_at` and `updated_at` timestamps.
- Business status fields (Order Status, Merchant Status, etc.) are modeled as enums matching the state machines in [13-BUSINESS-RULES.md § State Machines](13-BUSINESS-RULES.md#state-machines) exactly — no ad hoc string statuses.
- Money values are stored as fixed-precision integers (smallest currency unit) to avoid floating-point rounding errors in Payments, Refunds, and Pricing.

## Normalization Strategy

The schema is normalized to Third Normal Form (3NF) by default: each fact is stored once, owned by the table that represents its true business concept (e.g., a Product's price history is not duplicated into every Order Item beyond the price actually charged, which is intentionally captured — see [Controlled Denormalization Strategy](#controlled-denormalization-strategy)). Normalization protects the Non-Negotiable of inventory and financial accuracy described in [13-BUSINESS-RULES.md § Inventory](13-BUSINESS-RULES.md#inventory) and [§ Payments](13-BUSINESS-RULES.md#payments).

## Controlled Denormalization Strategy

Denormalization is permitted only where normalization would compromise historical accuracy or read performance in a way that matters to the business:

| Case | Denormalized Field | WHY |
|---|---|---|
| Order Item | Product name and price at time of order | An Order must reflect what was actually agreed, even if the Product is later renamed or repriced (per [13-BUSINESS-RULES.md § Pricing](13-BUSINESS-RULES.md#products)) |
| Reporting schema | Pre-aggregated summary tables for Sales/Inventory/Financial reports | Avoids expensive cross-schema joins on every report view, consistent with the Performance quality attribute in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes) |

Any further denormalization must be justified using the same WHY / Benefits / Trade-offs / Alternatives Considered / Future Impact format used throughout this document.

---

## Naming Conventions

| Object | Convention | Example |
|---|---|---|
| Database | Singular, lowercase, project-scoped | `ebalangay` |
| Schema | Lowercase, matches Bounded Context name | `orders`, `inventory` |
| Table | Plural, snake_case, no schema-prefix repetition | `orders.orders`, `orders.order_items` |
| Column | snake_case, descriptive, no abbreviations | `total_amount`, not `tot_amt` |
| Primary Key | `id` | `id` |
| Foreign Key | `<referenced_singular>_id` | `merchant_id`, `store_id` |
| Index | `idx_<table>_<column(s)>` | `idx_orders_customer_id` |
| Unique Constraint | `uq_<table>_<column(s)>` | `uq_customers_contact_method` |
| Check Constraint | `chk_<table>_<rule>` | `chk_products_price_positive` |
| Enum | Singular PascalCase type name, snake_case values | `OrderStatus` with values `created`, `payment_pending` |
| View | `vw_<purpose>` | `vw_merchant_sales_summary` |
| Materialized View | `mvw_<purpose>` | `mvw_platform_daily_metrics` |
| Trigger | `trg_<table>_<event>` | `trg_orders_updated_at` |
| Stored Procedure/Function | `fn_<purpose>` | `fn_reserve_stock` |

> **Callout:** Naming must use terms exactly as defined in [15-GLOSSARY.md](15-GLOSSARY.md) — a table is never named using a Deprecated Name (e.g., no `vendors` table; the term is `merchants`).

---

## UUID Strategy

| Aspect | Decision |
|---|---|
| UUID Version | UUIDv7 (time-ordered) |
| Generation | Generated at the application layer at Entity creation, not left to database default, so identifiers are available before persistence completes |
| Storage | Stored as native PostgreSQL `uuid` type, never as text |
| Performance Considerations | UUIDv7's time-ordered structure avoids the index fragmentation of random UUIDv4 while still providing global uniqueness across modules and, eventually, services |

### Architecture Decision: UUIDv7 over Auto-Incrementing Integers or UUIDv4

| Aspect | Detail |
|---|---|
| WHY | Identifiers must be safely generated by any client (including an Offline POS client with no connectivity) without a central sequence, and must eventually work across independently deployed services |
| Benefits | Globally unique, sortable by creation time, index-friendly, safe for offline generation |
| Trade-offs | Slightly larger storage footprint than integers |
| Alternatives Considered | Auto-incrementing integers (rejected: cannot be safely generated offline or across future independent services); UUIDv4 (rejected: random ordering fragments indexes) |
| Future Impact | Directly enables [Offline-First Strategy](02-ARCHITECTURE.md#offline-first-strategy) — an Offline POS sale can be assigned a permanent, valid ID before it ever reaches the server |

---

## Schema Organization

| Schema | Ownership | Responsibility |
|---|---|---|
| identity | Identity module | Users, Roles, Permissions, Sessions |
| merchant | Merchant module | Merchants, Stores, Branches, Employees |
| catalog | Catalog module | Products, Product Variants, Categories, Brands |
| inventory | Inventory module | Stock, Warehouses, Suppliers, Purchase Orders |
| orders | Orders module | Orders, Order Items |
| payments | Payments module | Payments, Transactions, Refunds |
| delivery | Delivery module | Deliveries, Riders |
| crm | CRM module | Customer recognition, Loyalty, Rewards |
| marketing | Marketing module | Coupons, Promotions, Campaigns |
| analytics | Analytics module | Derived/aggregated business insight |
| notifications | Notifications module | Notification records and delivery status |
| pos | POS module | POS sales and Offline POS synchronization records |
| reporting | Reporting module | Report-facing views and materialized views |
| audit | Cross-cutting | Immutable Audit Logs and Activity Logs across all schemas |
| shared | Shared Kernel | Addresses, Files, Market/Region, Zone, common enums/value types used by multiple schemas |

Every schema boundary here is a direct data-layer mirror of the module boundary defined in [02-ARCHITECTURE.md § Modular Monolith Structure](02-ARCHITECTURE.md#modular-monolith-structure) — this is what keeps schema-per-service extraction (see [Future Evolution](#future-evolution)) a mechanical operation rather than a redesign.

---

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : has
    USERS ||--o| MERCHANTS : "may own"
    USERS ||--o| CUSTOMERS : "may be"
    USERS ||--o| RIDERS : "may be"
    ROLES ||--o{ PERMISSIONS : grants
    USERS }o--o{ ROLES : "assigned"

    MARKETS ||--o{ MERCHANTS : scopes
    MARKETS ||--o{ ZONES : contains
    MERCHANTS ||--o{ STORES : owns
    STORES }o--|| ZONES : "discoverable within"
    STORES ||--o{ BRANCHES : "has (reserved, not yet MVP-active)"
    STORES ||--o{ EMPLOYEES : employs
    STORES ||--o{ PRODUCTS : lists
    ADDRESSES }o--|| ZONES : "validated against"

    PRODUCTS ||--o{ PRODUCT_VARIANTS : has
    PRODUCTS }o--|| CATEGORIES : "belongs to"
    PRODUCTS }o--o| BRANDS : "belongs to"
    PRODUCT_VARIANTS ||--o| INVENTORY : "tracked by"

    WAREHOUSES ||--o{ INVENTORY : stores
    SUPPLIERS ||--o{ PURCHASE_ORDERS : fulfills
    PURCHASE_ORDERS ||--o{ INVENTORY : replenishes

    CUSTOMERS ||--o{ ADDRESSES : has
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--o{ ORDER_ITEMS : contains
    ORDER_ITEMS }o--|| PRODUCT_VARIANTS : references

    ORDERS ||--o| PAYMENTS : "paid via"
    PAYMENTS ||--o{ TRANSACTIONS : records
    PAYMENTS ||--o{ REFUNDS : "may have"

    ORDERS ||--o| DELIVERIES : fulfilled_by
    DELIVERIES }o--|| RIDERS : "assigned to"

    ORDERS }o--o| COUPONS : "may apply"
    STORES ||--o{ PROMOTIONS : runs

    ORDERS ||--o{ NOTIFICATIONS : triggers
    USERS ||--o{ AUDIT_LOGS : "acts, generating"
    USERS ||--o{ ACTIVITY_LOGS : generates

    PRODUCTS ||--o{ FILES : "has images"
```

---

## Domain Models

### Full Domain Model Documentation

#### User

| Field | Detail |
|---|---|
| Purpose | Represents any authenticated actor account on the platform |
| Description | The umbrella identity record underlying Customer, Merchant, Employee, Rider, Administrator, and Super Administrator per [15-GLOSSARY.md § User](15-GLOSSARY.md) |
| Business Owner | Identity module |
| Relationships | One User may be linked to one Merchant, Customer, or Rider profile; many-to-many with Roles |
| Lifecycle | Created at registration → Active → Suspended (per role-specific rules) → Terminated/Closed |
| Validation Rules | Verified contact method required before role-specific privileges activate, per [13-BUSINESS-RULES.md § CUST-001 / MERCH-001](13-BUSINESS-RULES.md#customer-management) |
| Soft Delete Policy | Soft-deleted only; never hard-deleted, to preserve referential integrity of historical Orders/Audit Logs |
| Audit Policy | All authentication events and role changes logged |
| Future Expansion | May support multiple simultaneous linked profiles (e.g., a Customer who is also a Rider) without schema change, per the one-to-many relationship already modeled |

#### Merchant

| Field | Detail |
|---|---|
| Purpose | Represents the business entity approved to sell on the platform |
| Description | Owns one or more Stores; subject to Approval/Suspension per [13-BUSINESS-RULES.md § Merchant Management](13-BUSINESS-RULES.md#merchant-management) |
| Business Owner | Merchant module |
| Relationships | One User → one Merchant; one Merchant → many Stores |
| Lifecycle | Mirrors [13-BUSINESS-RULES.md § Merchant Lifecycle](13-BUSINESS-RULES.md#state-machines) exactly |
| Validation Rules | Cannot transition to Active without passing Approval |
| Soft Delete Policy | Soft-deleted; Terminated status is preferred over deletion to preserve Order history |
| Audit Policy | Every status transition logged with reviewing Administrator identity |
| Future Expansion | Multi-owner Merchant accounts (more than one User with owner-level access) may be added without altering the Store relationship |

#### Store

| Field | Detail |
|---|---|
| Purpose | Represents a single customer-facing storefront |
| Description | The discoverable unit in the Hyperlocal Marketplace, per [15-GLOSSARY.md § Store](15-GLOSSARY.md) |
| Business Owner | Merchant module |
| Relationships | Belongs to one Merchant; has many Branches, Employees, Products, Promotions |
| Lifecycle | Mirrors [13-BUSINESS-RULES.md § Store Lifecycle](13-BUSINESS-RULES.md#state-machines) |
| Validation Rules | Must have at least one Product and a valid location before submission for Approval |
| Soft Delete Policy | Soft-deleted via Permanently Closed status, never hard-deleted |
| Audit Policy | Status transitions and operating-hours changes logged |
| Future Expansion | Multi-Branch fulfillment support (see Branch entity) without altering Store identity |

#### Product

| Field | Detail |
|---|---|
| Purpose | Represents an item a Merchant offers for sale |
| Description | The core catalog unit; may have one or more Product Variants |
| Business Owner | Catalog module |
| Relationships | Belongs to one Store; belongs to one Category, optionally one Brand; has many Product Variants and Files (images) |
| Lifecycle | Mirrors [13-BUSINESS-RULES.md § Product Lifecycle](13-BUSINESS-RULES.md#state-machines) |
| Validation Rules | Must have name, category, and price before submission; prohibited categories are never approved |
| Soft Delete Policy | Soft-deleted via Delisted status |
| Audit Policy | Price and availability changes logged for dispute traceability |
| Future Expansion | Bundle support (multiple Products sold as one unit) is additive and does not require restructuring Product |

#### Product Variant

| Field | Detail |
|---|---|
| Purpose | Represents one specific sellable configuration of a Product |
| Description | Carries its own SKU and independent Stock tracking, per [15-GLOSSARY.md § SKU](15-GLOSSARY.md) |
| Business Owner | Catalog module |
| Relationships | Belongs to one Product; referenced by Inventory and Order Items |
| Lifecycle | Active while its parent Product is Active; independently tracked for stock exhaustion |
| Validation Rules | SKU must be unique within a Merchant's catalog |
| Soft Delete Policy | Soft-deleted with parent Product |
| Audit Policy | Stock-affecting changes logged via Inventory audit trail |
| Future Expansion | Additional Attributes (e.g., new variant dimensions) can be added without breaking existing Variant records |

#### Inventory

| Field | Detail |
|---|---|
| Purpose | Represents the current sellable stock quantity for a Product Variant at a location |
| Description | The single source of truth preventing overselling across POS and marketplace channels, per [13-BUSINESS-RULES.md § INV-001](13-BUSINESS-RULES.md#inventory) |
| Business Owner | Inventory module |
| Relationships | Belongs to one Product Variant; located at one Warehouse or Branch |
| Lifecycle | Mirrors [13-BUSINESS-RULES.md § Inventory Lifecycle](13-BUSINESS-RULES.md#state-machines) |
| Validation Rules | Quantity can never go negative; Reserved quantity can never exceed on-hand quantity |
| Soft Delete Policy | Not deleted — historical stock movements are preserved as immutable ledger entries |
| Audit Policy | Every adjustment, reservation, and release logged with reason and actor |
| Future Expansion | Multi-location pooled stock (shared across Branches of one Store) is supported by the existing location reference without schema change |

#### Order

| Field | Detail |
|---|---|
| Purpose | Represents a confirmed, trackable purchase transaction |
| Description | The Aggregate root binding Order Items, Payment, and Delivery, per [15-GLOSSARY.md § Order vs. Cart](15-GLOSSARY.md) |
| Business Owner | Orders module |
| Relationships | Belongs to one Customer and one Store; has many Order Items; has one Payment; has zero or one Delivery |
| Lifecycle | Mirrors [13-BUSINESS-RULES.md § Order Lifecycle](13-BUSINESS-RULES.md#state-machines) exactly |
| Validation Rules | All Order Items must belong to the same Store; total must equal the sum of Order Item line totals |
| Soft Delete Policy | Never deleted — Cancelled is a terminal status, not a deletion |
| Audit Policy | Every status transition logged immutably, including actor and timestamp |
| Future Expansion | Multi-store cart/checkout (explicitly out of scope per [01-PRODUCT.md § Out of Scope](01-PRODUCT.md#out-of-scope)) would require an Order-grouping concept above this entity, not a change to it |

#### Order Item

| Field | Detail |
|---|---|
| Purpose | Represents one line of a purchased Product Variant within an Order |
| Description | Captures product name and price **at time of order** — a deliberate denormalization (see [Controlled Denormalization Strategy](#controlled-denormalization-strategy)) |
| Business Owner | Orders module |
| Relationships | Belongs to one Order; references one Product Variant |
| Lifecycle | Immutable once the Order is Confirmed |
| Validation Rules | Quantity must be positive and must not exceed reserved Stock at creation |
| Soft Delete Policy | Never deleted independent of its Order |
| Audit Policy | Covered under the parent Order's audit trail; each modification recorded per ORD-008/ORD-004 below |
| Future Expansion | Partial-fulfillment tracking (per ORD-006) can add a fulfilled-quantity field without altering existing rows |

> **Callout — Immutability Trigger (resolves ORD-004 alignment):** An Order Item is **not** immutable the instant its Order becomes Confirmed. Per [13-BUSINESS-RULES.md § ORD-004](13-BUSINESS-RULES.md#orders), a Customer may request a modification any time before the Order enters Preparing. Each accepted modification is written as a **new Order Item version** (an append, never an overwrite) so the original requested and finally-fulfilled state are both preserved for audit. Full immutability begins only once the Order transitions to Preparing.

#### Payment

| Field | Detail |
|---|---|
| Purpose | Represents the financial transaction settling an Order |
| Description | Tracks method (GCash, Maya, Cash on Delivery), amount, and confirmation state per [13-BUSINESS-RULES.md § Payments](13-BUSINESS-RULES.md#payments) |
| Business Owner | Payments module |
| Relationships | Belongs to one Order; has many Transactions (provider callbacks/attempts); may have Refunds |
| Lifecycle | Mirrors [13-BUSINESS-RULES.md § Payment Lifecycle](13-BUSINESS-RULES.md#state-machines) |
| Validation Rules | Confirmed amount must exactly match Order total |
| Soft Delete Policy | Never deleted — financial records are permanent |
| Audit Policy | Every state transition and provider callback logged verbatim |
| Future Expansion | Additional payment methods are added as new enum values, not schema changes |

#### Delivery

| Field | Detail |
|---|---|
| Purpose | Represents the fulfillment journey of an Order requiring transport to the Customer |
| Description | Tracks Rider assignment and status per [13-BUSINESS-RULES.md § Delivery](13-BUSINESS-RULES.md#delivery) |
| Business Owner | Delivery module |
| Relationships | Belongs to one Order; assigned to one Rider at a time |
| Lifecycle | Mirrors [13-BUSINESS-RULES.md § Delivery Lifecycle](13-BUSINESS-RULES.md#state-machines) |
| Validation Rules | Cannot be marked Delivered without a completion confirmation event |
| Soft Delete Policy | Never deleted |
| Audit Policy | Assignment, pickup, and completion events logged with Rider identity |
| Future Expansion | Route/Zone optimization data can be attached without altering core Delivery status tracking |

### Condensed Domain Models

| Entity | Purpose | Business Owner | Key Relationships | Soft Delete | Audit Policy |
|---|---|---|---|---|---|
| Role | Named set of Permissions assigned to a User in context | Identity | Many-to-many with User | N/A (reference data) | Changes to role definitions logged |
| Permission | Atomic allowed action | Identity | Belongs to Role(s) | N/A (reference data) | Changes logged |
| Branch | A physical/operational location under one Store | Merchant | Belongs to Store; has Inventory | Soft-deleted | Movements logged via Inventory |
| Employee | A Store's staff account with scoped access | Merchant | Belongs to one Store; linked to one User | Soft-deleted | Access/role changes logged |
| Customer | Individual buying from Merchants | Identity/CRM | Linked to one User; has Addresses, Orders | Soft-deleted | Registration and profile changes logged |
| Category | Controlled product classification | Catalog | Has many Products | Not deleted, deactivated | Taxonomy changes logged |
| Brand | Manufacturer/label identity | Catalog | Has many Products | Soft-deleted | N/A |
| Warehouse | Storage/fulfillment point | Inventory | Has Inventory records | Soft-deleted | Stock movement logged |
| Supplier | Upstream business providing stock | Inventory | Fulfills Purchase Orders | Soft-deleted | Fulfillment status logged |
| Purchase Order | A Merchant's stock order to a Supplier | Inventory | Belongs to Supplier; replenishes Inventory | Never deleted | Fulfillment events logged; state transitions follow [13-BUSINESS-RULES.md § INV-009](13-BUSINESS-RULES.md#inventory) |
| Market / Region | The administrative and expansion-stage boundary (Butuan, Caraga, Mindanao, ...) that scopes an Administrator's authority and a Merchant/Store's operating market | Shared | Referenced by Merchant, Store (operating market), and Administrator (assigned scope, per RBAC-003) | Never deleted; deactivated markets are closed, not removed | Assignment and boundary changes logged |
| Zone | A defined geographic service area within a Market, bounding where a Store is discoverable and where Delivery/Address validity is evaluated | Shared | Belongs to one Market; referenced by Store (discoverability) and Address (deliverability, per CUST-005) | Soft-deleted | Boundary changes logged |
| Transaction | A single provider-level payment attempt/callback | Payments | Belongs to Payment | Never deleted | Fully logged verbatim |
| Refund | A return of funds against a Payment | Payments | Belongs to Payment | Never deleted | Reason and approver logged |
| Rider | Individual performing Delivery | Identity/Delivery | Linked to one User; assigned to Deliveries | Soft-deleted | Assignment/completion history logged |
| Address | A stored Customer delivery location | Shared | Belongs to Customer | Soft-deleted | Changes logged |
| Coupon | A code granting a defined discount | Marketing | Applied to Orders | Expires, not deleted | Issuance and redemption logged |
| Promotion | A time-bound discount across Products | Marketing | Belongs to Store | Expires, not deleted | Activation/deactivation logged |
| Notification | A dispatched message record | Notifications | References triggering Entity (Order, Delivery, etc.) | Retained per [Data Retention Policy](#data-retention-policy) | Delivery status logged |
| Audit Log | Immutable record of a consequential action | Cross-cutting (audit schema) | References acting User and affected Entity | Never deleted | Is itself the audit mechanism |
| Activity Log | General record of actor activity (non-consequential) | Cross-cutting (audit schema) | References acting User | Retained per policy, then purged | N/A |
| Session | A bounded authenticated period for a User | Identity | Belongs to User | Expires, purged per policy | Login/logout events logged |
| File | Stored media (product images, receipts) | Shared | Referenced by Product, Receipt, etc. | Soft-deleted, storage reclaimed on retention expiry | Upload/deletion logged |
| Report | A generated structured output (Sales, Inventory, Financial, Merchant, Platform) | Reporting | Reads from multiple schemas | N/A (derived) | Generation event logged |
| Analytics | Aggregated business insight data | Analytics | Derived from Orders, Inventory, Payments events | N/A (derived) | N/A |

---

## Relationship Rules

| Relationship Type | Example | Cascade Rule | Delete Rule | Update Rule |
|---|---|---|---|---|
| One-to-One | User ↔ Merchant | Cascade update of linked identifiers only | Restrict — a Merchant cannot be deleted while linked to a User without explicit unlinking | Propagate identifier changes only |
| One-to-Many | Store → Products | Cascade soft-delete flag downward when a Store is Permanently Closed | Restrict hard delete; soft-delete only | Independent per-row updates |
| Many-to-Many | User ↔ Role | Cascade removal of the association row only, never the User or Role itself | Restrict deletion of a Role in active use | Association changes are additive/removable, never destructive to either side |
| Aggregate-internal (Order → Order Items) | Order Items belong exclusively to one Order | Cascade soft-delete with parent Order | Order Items are never deleted independently of their Order | Immutable once Order is Confirmed |

**General rule:** hard deletes are never cascaded across business-meaningful entities. Only reference/association rows (e.g., a User-Role link) may be physically removed; every other relationship follows [Soft Delete Strategy](#soft-delete-strategy).

---

## Indexing Strategy

| Index Type | Usage |
|---|---|
| Primary Indexes | Every table's UUID primary key, per [UUID Strategy](#uuid-strategy) |
| Composite Indexes | Multi-column lookups matching real query patterns, e.g., `(store_id, status)` on Orders for a Merchant's active-order view |
| Unique Indexes | Enforce business-uniqueness invariants, e.g., verified Customer contact method (CUST-001), Merchant business identity (MERCH-002), SKU per Merchant |
| Search Indexes | Store/Product discovery by name and category for the Marketplace's Hyperlocal search |
| GIN | Used for full-text search across Product names/descriptions and for indexing array/JSON attribute fields |
| GiST | Reserved for future geographic/proximity queries (Zone-based Delivery, hyperlocal discovery by distance) |
| Full-Text Search | Applied to Product and Store discovery fields to support Marketplace browsing |
| Performance Considerations | Indexes are added only against observed or clearly anticipated query patterns — unused indexes are removed, since every index has a write-performance cost |

---

## Constraints

| Constraint Type | Usage |
|---|---|
| NOT NULL | Applied to every field required by a validation rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) (e.g., Order total, Payment amount) |
| CHECK | Enforces hard numeric/business invariants, e.g., non-negative Stock, positive Product price |
| UNIQUE | Enforces identity invariants (verified contact method, SKU per Merchant, business registration identity) |
| FOREIGN KEY | Enforces relationship integrity within a schema; cross-schema references are validated at the Application layer, not via cross-schema foreign keys (see [Database Design Principles](#database-design-principles)) |
| Business Constraints | Constraints that require business context (e.g., "cannot cancel after Preparing") are enforced in the Domain layer per [02-ARCHITECTURE.md § Domain-Driven Design](02-ARCHITECTURE.md#domain-driven-design), not at the database level, since they require more context than the database can safely evaluate |

---

## Soft Delete Strategy

No business-meaningful entity is ever hard-deleted. Every such table carries a status/lifecycle field (e.g., Terminated, Permanently Closed, Delisted) that represents "no longer active" without destroying the historical record — because Orders, Audit Logs, and Reports must remain reconcilable indefinitely per [13-BUSINESS-RULES.md § Data Retention](13-BUSINESS-RULES.md#platform-rules). Purely transient/reference data (e.g., an expired Session) may be physically purged per [Data Retention Policy](#data-retention-policy).

## Audit Logging Strategy

Every action identified as requiring an Audit Requirement in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) is written to the `audit` schema as an immutable, append-only record: acting User, action, affected Entity, timestamp, and relevant business context (e.g., reason for a Merchant Suspension). Audit Logs are never updated or deleted, and are never used as a substitute for the transactional tables they describe — they are a parallel, permanent record of *what happened*, satisfying [13-BUSINESS-RULES.md § PLAT-005](13-BUSINESS-RULES.md#platform-rules).

## Data Retention Policy

| Data Category | Retention Approach |
|---|---|
| Orders, Payments, Refunds | Retained indefinitely — permanent financial and transactional record |
| Audit Logs | Retained indefinitely, immutable |
| Sessions | Purged shortly after expiry |
| Activity Logs (non-consequential) | Retained for a defined operational window, then purged |
| Notifications | Retained for a defined window sufficient for dispute resolution, then purged |
| Soft-deleted reference data (Products, Stores, Merchants) | Retained indefinitely in soft-deleted state to preserve historical Order integrity |

## Partitioning Strategy

High-growth, append-mostly tables — Orders, Order Items, Audit Logs, Notifications — are candidates for time-based partitioning (e.g., by month) once volume in Butuan City approaches a scale where single-table scans measurably degrade performance. Partitioning is deferred until real volume justifies it, consistent with the Cost Efficiency quality attribute in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes) — it is documented here so the migration path is planned, not improvised under load.

## Replication Strategy

A read replica is introduced once Reporting/Analytics query load risks contending with transactional (Order/Payment) traffic — Reporting and Analytics schemas are the first workloads directed to a replica, since they are read-only by design (see [Domain Models § Report, Analytics](#condensed-domain-models)). Replication is scaled out progressively alongside [Multi-City Scaling Strategy](#multi-city-scaling-strategy), not provisioned ahead of demonstrated need.

## Backup Strategy

Automated, regularly scheduled full backups plus continuous write-ahead-log archiving allow point-in-time recovery. Backup integrity is verified through periodic restore testing — a backup that has never been restored is not considered a valid backup. This directly supports the Reliability quality attribute in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes).

> **Callout — Redis/BullMQ Durability:** PostgreSQL backup covers durable business state, but BullMQ/Redis (see [02-ARCHITECTURE.md § Event-Driven Architecture](02-ARCHITECTURE.md#event-driven-architecture)) temporarily holds in-flight background work — Notification dispatch, POS Synchronization batch processing, Report generation — that has been accepted but not yet completed. Redis persistence (append-only file durability) is enabled specifically so a Redis restart does not silently drop accepted-but-unprocessed jobs, and every such job is paired with an idempotent, re-runnable Application Service call (per [04-API.md § Idempotency Strategy](04-API.md#idempotency-strategy)) so a replayed job after recovery never double-applies its effect. A queue-reconciliation check runs after any Redis restart to detect and re-enqueue jobs that were accepted but never confirmed complete.

## Disaster Recovery

Recovery priority order, in the event of catastrophic failure: Payments and Orders first (financial integrity), then Inventory (business continuity), then Catalog/Merchant/Customer data, then Analytics/Reporting (rebuildable from source data if necessary). A documented, tested recovery runbook with defined recovery point and recovery time expectations is required before Production launch in Butuan City, per [02-ARCHITECTURE.md § Disaster Recovery](02-ARCHITECTURE.md#disaster-recovery).

## Migration Strategy

Schema migrations are additive-first: new columns are nullable or defaulted, new tables are introduced independently of consuming code, and destructive changes (column/table removal) only occur after the application code that depended on them has been fully migrated away and verified in Staging. Every migration is reversible or explicitly documented as a one-way migration with a justified reason. This discipline preserves the ability to roll back a bad Production deployment without data loss.

## Multi-City Scaling Strategy

| Stage | Database Approach |
|---|---|
| Butuan | Single PostgreSQL instance; schema-per-context boundaries already enforced |
| Caraga | Vertical scaling of the primary instance; introduction of a read replica for Reporting/Analytics |
| Mindanao | Evaluation of partitioning for high-growth tables (Orders, Audit Logs); connection pooling tuned for higher concurrent load |
| Philippines | Schemas under the highest sustained load (most plausibly Orders, Payments, Delivery) become candidates for extraction into their own physical database, mirroring whichever Bounded Contexts are extracted into independent services per [02-ARCHITECTURE.md § Future Evolution](02-ARCHITECTURE.md#future-evolution) |

This staged approach mirrors [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy) exactly — database scale-out never runs ahead of proven business scale-out.

## Performance Optimization

Query performance is optimized against real, observed access patterns from Monitoring (see [02-ARCHITECTURE.md § Monitoring](02-ARCHITECTURE.md#monitoring)), not speculative future patterns. Hot paths — Order creation, Stock reservation, POS sale recording — are held to the strictest performance standard since they are on the critical path of a live sale.

## Query Optimization Guidelines

- Every query touching Inventory reservation must be evaluated for lock contention under concurrent POS and marketplace sales.
- Reporting/Analytics queries never run directly against transactional tables during business hours load; they use replicas or pre-aggregated views (see [Controlled Denormalization Strategy](#controlled-denormalization-strategy)).
- No query pattern is added to a hot path without a corresponding index justified in [Indexing Strategy](#indexing-strategy).

## Data Integrity Rules

- Stock quantities, Order totals, and Payment amounts must always reconcile across their respective tables — this reconciliation is treated as a critical integrity invariant, not an eventual-consistency nicety.
- An Order's line items must always sum to its recorded total.
- A Payment's confirmed amount must always equal its Order's total.
- Every Inventory adjustment must be traceable to a reason and actor (INV-003).

## Security Considerations

Access to the database is scoped by least privilege per module/service account, mirroring [02-ARCHITECTURE.md § Authorization Architecture](02-ARCHITECTURE.md#authorization-architecture) — no application component holds broader database access than its Bounded Context requires. Sensitive fields (payment identifiers, verification data) are encrypted at rest. Detailed security controls are the subject of a dedicated `SECURITY.md`.

## Database Monitoring

Query performance, connection pool saturation, replication lag, and storage growth are monitored via the same Prometheus/Grafana stack described in [02-ARCHITECTURE.md § Monitoring](02-ARCHITECTURE.md#monitoring), so database health is visible alongside application health rather than as a separate blind spot.

## Client-Agnostic Design

> **New in v2.0.** eBalangay expanded from a Web-only frontend to a multi-platform ecosystem (Web, Mobile, future Desktop and Partner/Public APIs, per [02-ARCHITECTURE.md § API Consumers](02-ARCHITECTURE.md#api-consumers)). This section confirms — it does not change — that no table, relationship, or constraint in this document required modification to support that expansion.

This database was never designed around a specific client. Every table traces to a Bounded Context Entity or Aggregate (per [Domain Models](#domain-models)), which traces to a rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) — a business concept, not a screen. A `Customer`, an `Order`, or a `Delivery` row carries no notion of "was this created from Web or Mobile," because the business fact it represents (a Customer placed an Order; a Rider completed a Delivery) is identical regardless of which application recorded it.

The only place a client's platform is ever relevant is at the [Session](#full-domain-model-documentation) / Identity layer (per [09-SECURITY.md § Identity Management](09-SECURITY.md#identity-management)) — a Session may note which platform it was issued from purely for security/observability purposes (e.g., "new device login" alerts per CUST-002). That metadata is a property of a Session, not a fork in how any business entity is modeled. This is precisely why adding Mobile as a fully-supported platform required **zero migrations to Orders, Payments, Inventory, or any other business schema** — the multi-platform expansion in [02-ARCHITECTURE.md](02-ARCHITECTURE.md) is a client-layer and `packages/api-client` change exclusively.

## Future Evolution

Because every schema is already scoped to exactly one Bounded Context with no cross-schema foreign keys, any schema can be migrated to its own physical database with only a connection-configuration change at the Infrastructure layer — the Domain and Application layers above it, per [02-ARCHITECTURE.md § Future Evolution](02-ARCHITECTURE.md#future-evolution), do not change. This is the specific database-level payoff of the discipline enforced throughout this document: eBalangay's data architecture can grow from one PostgreSQL instance serving Butuan City to a distributed data layer serving the Philippines without ever requiring a redesign of what each table means.
