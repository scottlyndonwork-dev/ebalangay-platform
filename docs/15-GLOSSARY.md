# 15-GLOSSARY.md

**eBalangay — Ubiquitous Language & Glossary**

> This document is the **official vocabulary** of eBalangay. It defines the single, authoritative meaning of every business, product, marketplace, operational, and technical term used across the project. It is subordinate to [00-VISION.md](00-VISION.md), [01-PRODUCT.md](01-PRODUCT.md), and [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) — where those documents use a term, this glossary is what fixes its meaning going forward.
>
> **Rule for all future documents:** if a term is defined here, it must be used exactly as defined here — no synonym substitution, no silent redefinition. This is what makes a Ubiquitous Language possible: a Product Manager, an Engineer, a QA Analyst, and an AI coding agent must all mean the same thing when they say "Store" or "Order."

---

## Table of Contents

1. [How to Use This Glossary](#how-to-use-this-glossary)
2. [Category Index](#category-index)
3. [Core Disambiguation Terms (Full Definitions)](#core-disambiguation-terms-full-definitions)
4. [Alphabetical Glossary — Business & Marketplace](#alphabetical-glossary--business--marketplace)
5. [Alphabetical Glossary — Product & Inventory](#alphabetical-glossary--product--inventory)
6. [Alphabetical Glossary — Commerce](#alphabetical-glossary--commerce)
7. [Alphabetical Glossary — Delivery & Logistics](#alphabetical-glossary--delivery--logistics)
8. [Alphabetical Glossary — CRM & Marketing](#alphabetical-glossary--crm--marketing)
9. [Alphabetical Glossary — POS](#alphabetical-glossary--pos)
10. [Alphabetical Glossary — Notifications](#alphabetical-glossary--notifications)
11. [Alphabetical Glossary — Identity, Access & Security](#alphabetical-glossary--identity-access--security)
12. [Alphabetical Glossary — Analytics & Operations](#alphabetical-glossary--analytics--operations)
13. [Alphabetical Glossary — Technical & Architecture](#alphabetical-glossary--technical--architecture)
14. [Alphabetical Glossary — Multi-Platform & Monorepo](#alphabetical-glossary--multi-platform--monorepo)
15. [Alphabetical Index](#alphabetical-index)
16. [Acronym Index](#acronym-index)
17. [Synonym Tables](#synonym-tables)
18. [Official Naming Rules](#official-naming-rules)
19. [Terms That Should Never Be Used](#terms-that-should-never-be-used)
20. [Conclusion](#conclusion)

---

## How to Use This Glossary

- **Status** values: `Active` (in current use), `Reserved` (defined for future use, not yet implemented), `Deprecated` (superseded — see Deprecated Names).
- Every term's **Business Meaning** must trace back to a concept already established in [00-VISION.md](00-VISION.md), [01-PRODUCT.md](01-PRODUCT.md), or [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md). This glossary does not invent new business concepts — it names them precisely.
- Where a term has no meaningful technical dimension (e.g., "Mission"), the Technical Meaning field is omitted rather than filled with a placeholder.

> **Callout:** The single most common source of confusion in commerce platforms is near-synonym drift — "Merchant" quietly becoming "Vendor" in one document and "Seller" in another. This glossary exists specifically to prevent that drift. See [Core Disambiguation Terms](#core-disambiguation-terms-full-definitions).

---

## Category Index

| Category | Representative Terms |
|---|---|
| Business & Marketplace | Business, Marketplace, Merchant, Store, Branch, Customer, Buyer, Seller, Vendor, Supplier |
| Product & Inventory | Warehouse, Inventory, Stock, SKU, Barcode, Category, Brand, Variant, Attribute, Product, Bundle, Discount |
| Geographic & Administrative | Market / Region, Zone |
| Commerce | Order, Cart, Checkout, Payment, Refund, Wallet, Settlement, Commission |
| Delivery & Logistics | Delivery, Shipment, Courier, Rider, Route, Zone, Address |
| CRM & Marketing | CRM, Loyalty, Rewards, Referral, Promotion, Coupon, Campaign |
| POS | POS, Offline POS, Synchronization, Reservation, Receipt |
| Notifications | Notification, Push Notification, SMS, Email |
| Identity, Access & Security | User, Role, Permission, Administrator, Super Administrator, Audit Log, Session, Authentication, Authorization, Identity, Verification, Security |
| Analytics & Operations | Analytics, Reports, Dashboard |
| Technical & Architecture | API, Endpoint, DTO, Event, Queue, Cache, Database, Entity, Aggregate, Repository, Domain, Module, Component, Service, Controller, Architecture, Scalability, Availability, Reliability, Performance, Observability, Logging, Monitoring, CI/CD, Deployment, Infrastructure, Cloud, Storage, Backup, Recovery |
| Multi-Platform & Monorepo | Mobile App, Web (App), Native Module, Shared Package, Monorepo, Expo, OTA Updates, Device Storage |

---

## Core Disambiguation Terms (Full Definitions)

These are the terms most prone to synonym confusion. Each is given the full template.

### Merchant

| Field | Detail |
|---|---|
| Definition | A business entity approved to sell through eBalangay |
| Business Meaning | The primary economic actor eBalangay exists to serve, per [00-VISION.md § Mission](00-VISION.md#mission) |
| Technical Meaning | The account-holding entity that owns one or more Stores |
| Context | Used in every business, product, and rule document to refer to the seller-side business, never "vendor" or "seller" |
| Example Usage | "The Merchant must be Approved before creating a Store" |
| Related Terms | Store, Store Employee, Merchant Dashboard |
| Synonyms | None sanctioned — see [Terms That Should Never Be Used](#terms-that-should-never-be-used) |
| Common Misunderstandings | Confused with "Store" — a Merchant is the business; a Store is a specific storefront the Merchant operates |
| Cross References | [13-BUSINESS-RULES.md § Merchant Management](13-BUSINESS-RULES.md#merchant-management) |
| Status | Active |
| Preferred Naming | Merchant |
| Deprecated Names | Vendor, Seller (when referring to this entity) |

### Store

| Field | Detail |
|---|---|
| Definition | A single customer-facing storefront operated by a Merchant |
| Business Meaning | The unit a Customer discovers, browses, and orders from in the [Hyperlocal Marketplace](01-PRODUCT.md#marketplace-overview) |
| Technical Meaning | A discoverable entity owned by exactly one Merchant, holding its own Products and Operating Hours |
| Context | A Merchant may eventually operate more than one Store (see Branch) |
| Example Usage | "The Store must be Approved before it becomes discoverable" |
| Related Terms | Merchant, Branch |
| Synonyms | None sanctioned |
| Common Misunderstandings | Used interchangeably with "Merchant" — incorrect; Store is one storefront, Merchant is the business behind it |
| Cross References | [13-BUSINESS-RULES.md § Store Management](13-BUSINESS-RULES.md#store-management) |
| Status | Active |
| Preferred Naming | Store |
| Deprecated Names | Shop |

### Branch

| Field | Detail |
|---|---|
| Definition | A physical or operational location belonging to a single Store, used when a Store fulfills from more than one place |
| Business Meaning | Supports Medium Business merchants ([01-PRODUCT.md § User Personas — Ana](01-PRODUCT.md#user-personas)) who operate across multiple physical points |
| Technical Meaning | A location record scoped under one Store |
| Context | A Branch is not a Store — it does not have its own independent discovery listing |
| Example Usage | "Stock is tracked per Branch when a Store has more than one fulfillment location" |
| Related Terms | Store, Warehouse |
| Synonyms | Location (informal only, not preferred) |
| Common Misunderstandings | Confused with Warehouse — a Branch sells directly to customers; a Warehouse only stores/moves stock |
| Cross References | [13-BUSINESS-RULES.md § Inventory](13-BUSINESS-RULES.md#inventory) |
| Status | Reserved |
| Preferred Naming | Branch |
| Deprecated Names | N/A |

### Customer

| Field | Detail |
|---|---|
| Definition | An individual who buys from Merchants through eBalangay |
| Business Meaning | The demand-side actor whose trust and repeat use validates the marketplace |
| Technical Meaning | The account type that places Orders and holds Addresses |
| Context | Distinct from "Buyer," which is not a sanctioned platform term |
| Example Usage | "The Customer must verify a contact method before placing an Order" |
| Related Terms | Order, Address, CRM |
| Synonyms | None sanctioned |
| Common Misunderstandings | Occasionally conflated with "Buyer" in casual conversation — Customer is the only correct term |
| Cross References | [13-BUSINESS-RULES.md § Customer Management](13-BUSINESS-RULES.md#customer-management) |
| Status | Active |
| Preferred Naming | Customer |
| Deprecated Names | Buyer, Client |

### Buyer / Seller / Vendor

| Field | Detail |
|---|---|
| Definition | Generic commerce terms not used as formal eBalangay entities |
| Business Meaning | "Buyer" maps to Customer; "Seller"/"Vendor" map to Merchant |
| Technical Meaning | N/A — these are not modeled entities |
| Context | Retained in this glossary only to explicitly redirect usage |
| Example Usage | Do not write "the Buyer placed an order" — write "the Customer placed an Order" |
| Related Terms | Customer, Merchant |
| Synonyms | N/A |
| Common Misunderstandings | Writers new to the project default to generic e-commerce vocabulary; this entry exists to correct that on first encounter |
| Cross References | [Terms That Should Never Be Used](#terms-that-should-never-be-used) |
| Status | Deprecated |
| Preferred Naming | Customer (for Buyer); Merchant (for Seller/Vendor) |
| Deprecated Names | Buyer, Seller, Vendor |

### Supplier

| Field | Detail |
|---|---|
| Definition | A business that provides stock to a Merchant, upstream of the Customer-facing marketplace |
| Business Meaning | Closes the supply loop described in [00-VISION.md § Strategic Pillars](00-VISION.md#strategic-pillars) |
| Technical Meaning | An account type distinct from Merchant; fulfills to Merchants, not to Customers |
| Context | Never used interchangeably with Merchant or Vendor |
| Example Usage | "The Supplier confirms fulfillment of the Merchant's stock order" |
| Related Terms | Warehouse, Inventory, Merchant |
| Synonyms | None sanctioned |
| Common Misunderstandings | Confused with "Vendor" (a deprecated term) — Supplier is the only correct term for this upstream role |
| Cross References | [13-BUSINESS-RULES.md § Inventory — Suppliers](13-BUSINESS-RULES.md#inventory) |
| Status | Active |
| Preferred Naming | Supplier |
| Deprecated Names | Vendor (when referring to this role) |

### SKU

| Field | Detail |
|---|---|
| Definition | Stock Keeping Unit — the unique identifier for one specific sellable Product Variant |
| Business Meaning | Enables precise stock tracking when a Product has multiple Variants |
| Technical Meaning | A unique code scoped to a Merchant's catalog |
| Context | A Product may have one SKU (no variants) or many (one per Variant) |
| Example Usage | "Each size of the shirt has its own SKU for independent stock tracking" |
| Related Terms | Product, Variant, Barcode, Stock |
| Synonyms | None |
| Common Misunderstandings | Confused with Barcode — a SKU is an internal identifier; a Barcode is a scannable physical-world code that may or may not equal the SKU |
| Cross References | [13-BUSINESS-RULES.md § Products](13-BUSINESS-RULES.md#products) |
| Status | Active |
| Preferred Naming | SKU |
| Deprecated Names | N/A |

### Stock vs. Inventory

| Field | Detail |
|---|---|
| Definition | Stock = the physical quantity of a specific item on hand. Inventory = the overall system and record of all Stock across a Merchant's Products |
| Business Meaning | Distinguishes "how many of this item do we have" (Stock) from "the whole tracked picture of what we have" (Inventory) |
| Technical Meaning | Stock is a quantity value; Inventory is the aggregate domain covering Stock, Reservations, Adjustments, Transfers |
| Context | "Check the Stock level" vs. "review the Inventory report" |
| Example Usage | "Stock reached zero, so the Product's Inventory status became Out of Stock" |
| Related Terms | Reservation, SKU, Warehouse |
| Synonyms | N/A |
| Common Misunderstandings | Used interchangeably in casual speech — in official documents, keep the distinction above |
| Cross References | [13-BUSINESS-RULES.md § Inventory](13-BUSINESS-RULES.md#inventory) |
| Status | Active |
| Preferred Naming | Stock (quantity); Inventory (system/domain) |
| Deprecated Names | N/A |

### Order vs. Cart

| Field | Detail |
|---|---|
| Definition | Cart = a Customer's in-progress, unconfirmed selection of items. Order = a confirmed, trackable transaction created at Checkout |
| Business Meaning | A Cart carries no business obligation; an Order does |
| Technical Meaning | A Cart has no lifecycle state machine; an Order does (see [13-BUSINESS-RULES.md § Order Lifecycle](13-BUSINESS-RULES.md#state-machines)) |
| Context | Items "in the Cart" are not reserved Stock; items in an Order are |
| Example Usage | "The Customer's Cart became an Order once Checkout was confirmed" |
| Related Terms | Checkout, Reservation, Order Status |
| Synonyms | N/A |
| Common Misunderstandings | Assuming Stock is reserved while items sit in a Cart — it is not, only at Order creation |
| Cross References | [13-BUSINESS-RULES.md § Orders](13-BUSINESS-RULES.md#orders) |
| Status | Active |
| Preferred Naming | Cart, Order |
| Deprecated Names | N/A |

### Rider vs. Courier

| Field | Detail |
|---|---|
| Definition | Rider = the official eBalangay term for the individual who performs Delivery. "Courier" is not a used platform term |
| Business Meaning | Reflects the Philippine motorcycle-delivery context named in [01-PRODUCT.md § User Personas — Carlo](01-PRODUCT.md#user-personas) |
| Technical Meaning | Account type assigned to Delivery tasks |
| Context | Always "Rider," never "Courier" or "Driver," in any project document |
| Example Usage | "The Rider accepted the Delivery Assignment" |
| Related Terms | Delivery, Route, Zone |
| Synonyms | None sanctioned |
| Common Misunderstandings | Writers may default to "Courier" from generic logistics vocabulary — Rider is the only correct term |
| Cross References | [13-BUSINESS-RULES.md § Delivery](13-BUSINESS-RULES.md#delivery) |
| Status | Active |
| Preferred Naming | Rider |
| Deprecated Names | Courier, Driver |

### Offline POS

| Field | Detail |
|---|---|
| Definition | The capability for a Merchant to record a valid sale at the point of sale without active connectivity |
| Business Meaning | Direct expression of [00-VISION.md § Guiding Principles — Offline-first](00-VISION.md#guiding-principles); a lost sale to connectivity is a critical failure |
| Technical Meaning | A POS transaction recorded locally and reconciled via Synchronization once connectivity returns |
| Context | Not a separate product — it is the POS module operating without connectivity |
| Example Usage | "The Offline POS sale was queued and synchronized once the Merchant's connection returned" |
| Related Terms | POS, Synchronization, Reservation |
| Synonyms | N/A |
| Common Misunderstandings | Assumed to be a lesser or degraded version of POS — it is a first-class, fully valid transaction path |
| Cross References | [13-BUSINESS-RULES.md § POS](13-BUSINESS-RULES.md#pos) |
| Status | Active |
| Preferred Naming | Offline POS |
| Deprecated Names | N/A |

### Wallet vs. Settlement

| Field | Detail |
|---|---|
| Definition | Wallet = the record of funds held for or owed to an actor (Merchant, Rider). Settlement = the act of reconciling and releasing those funds to their rightful recipient |
| Business Meaning | Wallet is a balance; Settlement is a process/event |
| Technical Meaning | Wallet is a stateful balance record; Settlement is a triggered financial event per [13-BUSINESS-RULES.md § Payment Lifecycle](13-BUSINESS-RULES.md#state-machines) |
| Context | A Merchant's Wallet balance increases upon a Confirmed Payment and is reduced upon Settlement (payout) |
| Example Usage | "Confirmed Payments accumulate in the Merchant's Wallet until the next Settlement cycle" |
| Related Terms | Payment, Commission, Refund |
| Synonyms | N/A |
| Common Misunderstandings | Wallet is not a bank account substitute — it is an internal platform balance record |
| Cross References | [13-BUSINESS-RULES.md § Payments](13-BUSINESS-RULES.md#payments) |
| Status | Active |
| Preferred Naming | Wallet, Settlement |
| Deprecated Names | N/A |

---

## Alphabetical Glossary — Business & Marketplace

| Term | Definition | Business Meaning | Related / Synonyms | Status |
|---|---|---|---|---|
| Business | Any commercial entity operating on or through eBalangay | The general category encompassing Merchants and Suppliers | Related: Merchant, Supplier | Active |
| Marketplace | The overall platform surface where Merchants and Customers transact | The Digital Operating System's transactable core, per [01-PRODUCT.md § Marketplace Overview](01-PRODUCT.md#marketplace-overview) | Related: Hyperlocal, Digital Commerce | Active |

*(See [Core Disambiguation Terms](#core-disambiguation-terms-full-definitions) for Merchant, Store, Branch, Customer, Buyer/Seller/Vendor, and Supplier.)*

## Alphabetical Glossary — Product & Inventory

| Term | Definition | Business Meaning | Related / Synonyms | Status |
|---|---|---|---|---|
| Attribute | A named characteristic of a Product (e.g., color) that may define a Variant | Enables structured, comparable product data | Related: Variant, Category | Active |
| Barcode | A scannable physical-world code identifying a Product/SKU | Speeds up POS scanning; may or may not equal the SKU value | Related: SKU | Active |
| Brand | The manufacturer or label identity associated with a Product | Supports Customer trust and product discovery | Related: Product, Category | Active |
| Bundle | Two or more Products sold together as a single purchasable unit | Lets Merchants create combined offers | Related: Product, Promotion | Reserved |
| Category | A controlled classification a Product belongs to | Organizes discovery and enforces listing standards (see [13-BUSINESS-RULES.md § Products](13-BUSINESS-RULES.md#products)) | Related: Product, Brand | Active |
| Discount | A temporary, Merchant-set reduced price on a **single** Product, owned by the Catalog domain — distinct from a Promotion, which spans multiple Products and is owned by Marketing. Only one of the two applies at checkout unless the Merchant explicitly configures stacking (see [13-BUSINESS-RULES.md § PROD-004](13-BUSINESS-RULES.md#products)) | Related: Promotion, Product | Active |
| Product | An item a Merchant offers for sale | The core unit of the catalog | Related: SKU, Variant, Category | Active |
| Variant | A specific configuration of a Product (e.g., a size) with independent Stock | Allows one Product listing to represent multiple sellable options | Related: SKU, Attribute | Active |
| Warehouse | A storage/fulfillment point holding Stock on behalf of one or more Merchant locations | Supports Medium Business operations at scale | Related: Branch, Stock, Inventory | Active |

*(See [Core Disambiguation Terms](#core-disambiguation-terms-full-definitions) for SKU and Stock vs. Inventory.)*

## Alphabetical Glossary — Commerce

| Term | Definition | Business Meaning | Related / Synonyms | Status |
|---|---|---|---|---|
| Checkout | The process by which a Cart is confirmed into an Order | The moment Customer intent becomes a business obligation | Related: Cart, Order | Active |
| Commission | The portion of a transaction retained by eBalangay from a Merchant's sale | The platform's revenue mechanism | Related: Settlement, Wallet | Active |
| Payment | The transfer of funds from Customer to Merchant for an Order | Must be Confirmed before fulfillment proceeds (see PAY-001) | Related: Wallet, Settlement, Refund | Active |
| Refund | The return of funds to a Customer per policy | Protects Customer trust when fulfillment fails or is cancelled | Related: Payment, Order Cancellation | Active |

*(See [Core Disambiguation Terms](#core-disambiguation-terms-full-definitions) for Order vs. Cart and Wallet vs. Settlement.)*

## Alphabetical Glossary — Delivery & Logistics

| Term | Definition | Business Meaning | Related / Synonyms | Status |
|---|---|---|---|---|
| Address | A Customer's stored delivery location | Must fall within a serviced Zone to be usable for Delivery | Related: Zone, Delivery | Active |
| Delivery | The process of moving an Order from Merchant to Customer | Closes the commerce loop that distinguishes eBalangay from a catalog-only marketplace | Related: Rider, Route, Zone | Active |
| Route | The path a Rider follows to complete one or more Deliveries | Operational efficiency concept, not Customer-facing | Related: Rider, Zone | Reserved |
| Shipment | A grouped set of items moving together under one Delivery | Used when an Order spans multiple physical hand-offs | Related: Delivery, Order | Reserved |
| Market / Region | The administrative and expansion-stage boundary (e.g., Butuan, Caraga, Mindanao) that scopes an Administrator's authority and a Merchant/Store's operating market — distinct from Zone, which is a smaller, delivery-service-area concept nested within a Market | Grounds [13-BUSINESS-RULES.md § RBAC-003](13-BUSINESS-RULES.md#roles-permissions--rbac) and the [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy) stages as a real, modeled entity (see [03-DATABASE.md § Market / Region](03-DATABASE.md#full-domain-model-documentation)) | Related: Zone, Administrator | Active |
| Zone | A defined geographic service area **within a Market** that bounds where a Store is discoverable and where a Customer's Address is deliverable | Makes Hyperlocal discovery and Delivery deliverability concrete and checkable, rather than an unbounded notion of "nearby" (see [03-DATABASE.md § Market / Region, Zone](03-DATABASE.md#full-domain-model-documentation)) | Related: Address, Route, Market / Region | Active |

*(See [Core Disambiguation Terms](#core-disambiguation-terms-full-definitions) for Rider vs. Courier.)*

## Alphabetical Glossary — CRM & Marketing

| Term | Definition | Business Meaning | Related / Synonyms | Status |
|---|---|---|---|---|
| Campaign | A Merchant-initiated outreach message or offer to past Customers | Drives repeat engagement | Related: CRM, Coupon | Active |
| Coupon | A code granting a defined discount, with validity window and usage limit | Drives conversion for a specific offer | Related: Promotion, Campaign | Active |
| CRM | Customer Relationship Management — the Merchant's capability to recognize and retain repeat Customers | Turns one-time buyers into a durable customer base | Related: Loyalty, Rewards | Active |
| Loyalty | A Merchant-defined scheme recognizing repeat purchase behavior | Rewards Customer retention transparently | Related: CRM, Rewards | Active |
| Promotion | A time-bound discount applied across Products | Drives short-term demand without altering base Pricing | Related: Coupon, Pricing | Active |
| Referral | A mechanism by which an existing Customer or Merchant brings in a new one | Growth mechanism, not yet formally ruled in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) | Related: Campaign | Reserved |
| Rewards | Benefits a Customer redeems from accumulated Loyalty status | The redemption half of the Loyalty relationship | Related: Loyalty, CRM | Active |

## Alphabetical Glossary — POS

| Term | Definition | Business Meaning | Related / Synonyms | Status |
|---|---|---|---|---|
| POS | Point of Sale — the capability for a Merchant to record an in-person sale | Core counter-selling capability, online-connected by default | Related: Offline POS, Receipt | Active |
| Receipt | A generated record of a completed sale, POS or marketplace | Provided to the Customer at time of sale | Related: POS, Order | Active |
| Reservation | The temporary hold placed on Stock at Order or POS sale creation | Prevents overselling across simultaneous channels | Related: Stock, Order | Active |
| Synchronization | The process of reconciling Offline POS sales to the central record once connectivity returns | Preserves sale validity and stock accuracy across connectivity gaps | Related: Offline POS, Stock | Active |

*(See [Core Disambiguation Terms](#core-disambiguation-terms-full-definitions) for Offline POS.)*

## Alphabetical Glossary — Notifications

| Term | Definition | Business Meaning | Related / Synonyms | Status |
|---|---|---|---|---|
| Email | Notification channel used for non-urgent or record-keeping communication | Reserved for confirmations/summaries, not time-critical alerts | Related: Notification | Active |
| Notification | Any message informing an actor of an event relevant to their role | Keeps a multi-actor transaction coordinated | Related: Push Notification, SMS, Email | Active |
| Push Notification | Real-time, in-app/device alert for time-sensitive events | Primary channel for connected devices | Related: Notification, SMS | Active |
| SMS | Text-message notification channel for low-connectivity reach | Reaches actors when push cannot be assumed reliable | Related: Notification | Active |

## Alphabetical Glossary — Identity, Access & Security

| Term | Definition | Business Meaning | Related / Synonyms | Status |
|---|---|---|---|---|
| Administrator | Platform staff operating within an assigned Market/Region. "Platform Administrator" is the equally-preferred full form of this same term (used interchangeably in [01-PRODUCT.md](01-PRODUCT.md) and [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md)) — it is not a separate role | Keeps a specific market healthy and trustworthy | Related: Super Administrator, RBAC, Market / Region | Active |
| Audit Log | A permanent, immutable record of a consequential action | Makes every business rule verifiable after the fact | Related: RBAC, Security | Active |
| Authentication | Confirming an actor is who they claim to be | Precondition for any account-scoped action | Related: Identity, Session | Active |
| Authorization | Confirming an authenticated actor may perform a specific action | Enforces RBAC in practice | Related: Permission, Role | Active |
| Identity | The verified representation of a person or business on the platform | Underpins trust across Customer, Merchant, and Rider relationships | Related: Verification, Authentication | Active |
| Permission | A specific allowed action granted to a Role | The atomic unit of RBAC | Related: Role, Authorization | Active |
| Role | A named set of Permissions assigned to an actor in a given context | Determines default capability without ad hoc grants | Related: Permission, RBAC | Active |
| Security | The set of protections applied to actor data, funds, and access | Treated as highest-stakes per [00-VISION.md § Guiding Principles](00-VISION.md#guiding-principles) | Related: Authentication, Authorization | Active |
| Session | A bounded period of authenticated activity by an actor | Scopes how long Authentication remains valid | Related: Authentication | Active |
| Super Administrator | The role holding platform-wide stewardship authority | Reserved for stewardship functions, not daily operations (RBAC-004) | Related: Administrator, RBAC | Active |
| User | The general technical term for any authenticated actor account | Umbrella term underlying Customer, Merchant, Rider, etc. accounts | Related: Role, Identity | Active |
| Verification | The process of confirming a claimed identity or business detail | Precondition for Customer ordering and Merchant Approval | Related: Identity, Merchant Approval | Active |

## Alphabetical Glossary — Analytics & Operations

| Term | Definition | Business Meaning | Related / Synonyms | Status |
|---|---|---|---|---|
| Analytics | The processed, actionable view of a Merchant's or the platform's activity | Turns raw activity into decisions merchants can act on (see [00-VISION.md § Strategic Pillars](00-VISION.md#strategic-pillars)) | Related: Reports, Dashboard | Active |
| Dashboard | The visual surface presenting Analytics/Reports to an actor | Merchant's or Administrator's primary view into their operation | Related: Analytics, Reports | Active |
| Reports | Structured outputs reflecting Sales, Inventory, Financial, Merchant, or Platform state | Defined per domain in [13-BUSINESS-RULES.md § Reports](13-BUSINESS-RULES.md#reports) | Related: Analytics, Dashboard | Active |

## Alphabetical Glossary — Technical & Architecture

> These terms are engineering vocabulary. They are included so that engineering documents (`ARCHITECTURE.md`, `DATABASE.md`, `API.md`) use them consistently; most have no independent business meaning beyond supporting the business concepts defined above.

| Term | Definition | Technical Meaning | Related | Status |
|---|---|---|---|---|
| Aggregate | A cluster of related entities treated as a single consistency unit in domain modeling | DDD term; e.g., an Order and its line items form one Aggregate | Entity, Domain | Reserved |
| API | Application Programming Interface — the contract by which systems exchange requests and data | Defined in full in `API.md`, not this document | Endpoint | Reserved |
| Architecture | The structural design of the technical system | Defined in full in `ARCHITECTURE.md` | Component, Service | Reserved |
| Availability | The proportion of time a system is operational and reachable | A Non-Functional Requirement (see [01-PRODUCT.md § Non-Functional Requirements](01-PRODUCT.md#non-functional-requirements)) | Reliability | Reserved |
| Backup | A retained copy of data enabling Recovery | Supports Data Retention policy (PLAT-004) | Recovery, Storage | Reserved |
| Cache | Temporary storage of frequently accessed data for speed | Supports Performance requirements | Performance | Reserved |
| CI/CD | Continuous Integration / Continuous Deployment — automated build, test, and release practices | Defined in full in future engineering documents | Deployment | Reserved |
| Cloud | Externally hosted computing infrastructure | Defined in full in `ARCHITECTURE.md` | Infrastructure | Reserved |
| Component | A distinct, addressable part of the technical system | Defined in full in `ARCHITECTURE.md` | Module, Service | Reserved |
| Controller | The technical layer handling incoming requests for a Service | Defined in full in future engineering documents | Service, API | Reserved |
| Database | The technical system of record for persisted data | Defined in full in `DATABASE.md` | Entity, Repository | Reserved |
| Deployment | The act of releasing a technical change to a running environment | Defined in full in future engineering documents | CI/CD | Reserved |
| Domain | A bounded area of business logic (e.g., Orders, Inventory) | Mirrors the sections of [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) | Module, Aggregate | Active |
| DTO | Data Transfer Object — a structure used to move data between technical layers | Defined in full in future engineering documents | API, Entity | Reserved |
| Endpoint | A specific addressable operation exposed by an API | Defined in full in `API.md` | API | Reserved |
| Entity | A uniquely identifiable object within a Domain | Defined in full in `DATABASE.md` | Aggregate, Domain | Reserved |
| Event | A recorded occurrence of something happening in the system | Business Events are named throughout [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) (e.g., Order Created) | Audit Log, Notification | Active |
| Infrastructure | The underlying technical resources the platform runs on | Defined in full in `ARCHITECTURE.md` | Cloud, Deployment | Reserved |
| Logging | The recording of technical system events for diagnosis | Supports Observability | Monitoring, Observability | Reserved |
| Module | A cohesive grouping of related product/technical capability | Mirrors [01-PRODUCT.md § Core Product Modules](01-PRODUCT.md#core-product-modules) | Domain, Component | Active |
| Monitoring | The ongoing observation of system health | Supports Reliability and Availability | Observability, Logging | Reserved |
| Observability | The capacity to understand internal system state from external outputs | A Non-Functional Requirement | Monitoring, Logging | Reserved |
| Performance | The speed and responsiveness of the system under real use | A Non-Functional Requirement, especially on modest devices/connections | Availability | Reserved |
| Queue | An ordered holding structure for work awaiting processing | Relevant to Offline POS Synchronization ordering | Synchronization, Event | Reserved |
| Recovery | The process of restoring service/data after failure | Supports Reliability | Backup | Reserved |
| Reliability | The system's consistency in behaving correctly over time | A Non-Functional Requirement treated as near-existential (see [01-PRODUCT.md § Non-Functional Requirements](01-PRODUCT.md#non-functional-requirements)) | Availability | Active |
| Repository | The technical pattern for accessing and persisting Entities | Defined in full in `DATABASE.md` | Entity, Database | Reserved |
| Scalability | The system's ability to grow from one city to national scale without redesign | A Non-Functional Requirement directly tied to [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy) | Architecture | Active |
| Service | A cohesive unit of technical functionality | Defined in full in `ARCHITECTURE.md` | Component, Module | Reserved |
| Storage | The technical means by which data and files are retained | Defined in full in `ARCHITECTURE.md` | Database, Backup | Reserved |

## Alphabetical Glossary — Multi-Platform & Monorepo

> **New in v2.0.** These terms exist because eBalangay expanded from a single Web frontend to a multi-platform ecosystem — see [02-ARCHITECTURE.md § Monorepo Architecture](02-ARCHITECTURE.md#monorepo-architecture) and [14-CODING-STANDARDS.md § Repository Standards](14-CODING-STANDARDS.md#repository-standards).

| Term | Definition | Technical Meaning | Related | Status |
|---|---|---|---|---|
| Mobile App | eBalangay's native Android/iOS client (`apps/mobile`), serving the Consumer and Rider experience | Built with React Native and Expo; consumes the same API as Web through `packages/api-client` | Web, Shared Package, Expo | Active |
| Web (App) | eBalangay's browser-based client (`apps/web`), serving the Consumer, Merchant Dashboard, and Admin Console surfaces | Built with Next.js | Mobile App, Shared Package | Active |
| Native Module | A platform-specific capability (Camera, Location, Secure Store, Notifications) accessed only from within `apps/mobile`, never from a shared package | Wrapped thinly so shared business logic never depends on it directly | Mobile App | Active |
| Shared Package | A versioned, platform-agnostic library under `packages/` (e.g., `validation`, `types`, `ui`) consumed by every application | The mechanism that guarantees one business-logic implementation across Web, Mobile, and future Desktop | Monorepo, Mobile App, Web | Active |
| Monorepo | A single repository containing every application and shared package, per [02-ARCHITECTURE.md § Monorepo Architecture](02-ARCHITECTURE.md#monorepo-architecture) | Enables atomic, cross-platform changes in one reviewable commit | Shared Package | Active |
| Expo | The managed React Native tooling and runtime eBalangay's Mobile App is built with | Provides Camera, Location, Notifications, Secure Store, and OTA Update capability without a custom native build for most changes | Mobile App, OTA Updates | Active |
| OTA Updates | Over-the-air updates — JavaScript-only Mobile App changes shipped without a full app-store release | Delivered via Expo's update mechanism; a change touching a Native Module or permission still requires a full native build | Expo, Mobile App | Active |
| Device Storage | On-device persistent storage used by the Mobile App to queue Offline actions and store credentials securely | Implemented via Expo Secure Store for credentials; encrypted local storage for queued Offline POS/Order/Delivery data | Mobile App, Offline POS | Active |

---

## Alphabetical Index

A–B: Address, Administrator, Analytics, Attribute, Audit Log, Authentication, Authorization, Barcode, Branch, Brand, Buyer, Business, Bundle
C: Cache, Campaign, Cart, Category, Checkout, CI/CD, Cloud, Commission, Component, Controller, Coupon, Courier (deprecated), CRM, Customer
D: Dashboard, Database, Delivery, Deployment, Device Storage, Discount, DTO, Domain
E: Email, Endpoint, Entity, Event, Expo
I: Identity, Infrastructure, Inventory
L: Logging, Loyalty
M: Market / Region, Marketplace, Merchant, Mobile App, Module, Monitoring, Monorepo
N: Native Module, Notification
O: Observability, Offline POS, Order, OTA Updates
P: Payment, Performance, Permission, POS, Product, Promotion, Push Notification
Q: Queue
R: Receipt, Recovery, Referral, Refund, Reliability, Reports, Repository, Reservation, Rewards, Rider, Role, Route
S: Scalability, Security, Seller (deprecated), Service, Session, Settlement, Shared Package, Shipment, SKU, SMS, Stock, Storage, Store, Super Administrator, Supplier, Synchronization
U: User
V: Variant, Vendor (deprecated), Verification
W: Wallet, Warehouse, Web (App)
Z: Zone

---

## Acronym Index

### Business Acronyms

| Acronym | Meaning |
|---|---|
| MSME | Micro, Small, and Medium Enterprise |
| MVP | Minimum Viable Product |
| CRM | Customer Relationship Management |
| RICE | Reach, Impact, Confidence, Effort (prioritization framework) |
| MoSCoW | Must, Should, Could, Won't have (prioritization framework) |

### Technical Acronyms

| Acronym | Meaning |
|---|---|
| API | Application Programming Interface |
| DTO | Data Transfer Object |
| CI/CD | Continuous Integration / Continuous Deployment |
| RBAC | Role-Based Access Control |

### Marketplace Acronyms

| Acronym | Meaning |
|---|---|
| SKU | Stock Keeping Unit |
| POS | Point of Sale |
| COD | Cash on Delivery |

---

## Synonym Tables

| Preferred Term | Deprecated / Non-Sanctioned Synonyms |
|---|---|
| Merchant | Vendor, Seller |
| Customer | Buyer, Client |
| Store | Shop |
| Rider | Courier, Driver |
| Supplier | Vendor (in the upstream-supply sense) |

---

## Official Naming Rules

- **Names must match the business concept exactly** — no abbreviations invented ad hoc (write "Merchant," not "Merch" or "Biz").
- **Roles are named for what the actor is, not what they use** — "Rider," not "Delivery App User."
- **No duplicate concepts under different names across documents** — if a new document needs a term not listed here, propose the addition to this glossary before using it elsewhere.
- **Technical terms stay generic and undecorated** — e.g., "Entity," not "EntityModelObject."

| Good Names | Bad Names | Why |
|---|---|---|
| Merchant | Vendor | "Vendor" is deprecated — see Synonym Tables |
| Store | Shop | Inconsistent with established term |
| Rider | Delivery Guy | Informal, non-professional, inconsistent |
| Offline POS | Offline Mode | Vague — this is a first-class capability, not a fallback "mode" |
| Reservation | Hold, Lock | "Reservation" is the fixed business term; technical near-synonyms cause drift |

---

## Terms That Should Never Be Used

| Term | Reason | Use Instead |
|---|---|---|
| Vendor | Ambiguous between Merchant and Supplier | Merchant or Supplier, as appropriate |
| Seller | Redundant with Merchant | Merchant |
| Buyer | Redundant with Customer | Customer |
| Shop | Redundant with Store | Store |
| Courier / Driver | Redundant with Rider | Rider |
| Client | Redundant with Customer | Customer |
| Admin (as a formal term in documents) | Ambiguous between Administrator and Super Administrator | Administrator or Super Administrator, explicitly |

---

## Conclusion

This glossary is the permanent linguistic foundation of eBalangay. Every document that follows — technical, operational, or business — inherits its vocabulary from here. Where a needed term does not yet exist in this glossary, it must be added here first, with the full disambiguation this document models, before it is used anywhere else. A shared, disciplined vocabulary is what allows a Product Manager, an Engineer, and an AI coding agent to build the same thing without a single misunderstood word.
