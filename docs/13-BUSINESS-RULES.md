# 13-BUSINESS-RULES.md

**eBalangay — Business Rules Handbook**

> This document is the **authoritative source of business logic** for eBalangay. It defines how the business works, not how software implements it. If any implementation ever disagrees with this document, **this document is correct** and the implementation must be fixed.
>
> This document is subordinate to [00-VISION.md](00-VISION.md) and [01-PRODUCT.md](01-PRODUCT.md). It contains no technologies, no APIs, no database design, and no code — only business policy, logic, and process.
>
> **Platform-Agnostic by Design (confirmed v2.0):** every rule in this document governs the *business*, never a *client*. Now that eBalangay is reachable through Web, Mobile, and future Desktop (per [01-PRODUCT.md § Platform Strategy](01-PRODUCT.md#platform-strategy)), this document required **zero changes to any rule** — an Order created from Mobile follows ORD-001 exactly as one created from Web; a Merchant Suspension (MERCH-003) applies regardless of which application the Merchant last used. Where a rule references an Actor (Customer, Merchant, Rider, Administrator), it means the business role, never a specific application — see [15-GLOSSARY.md](15-GLOSSARY.md).

---

## Table of Contents

1. [Document Conventions](#document-conventions)
2. [State Machines](#state-machines)
3. [Customer Management](#customer-management)
4. [Merchant Management](#merchant-management)
5. [Store Management](#store-management)
6. [Products](#products)
7. [Inventory](#inventory)
8. [Orders](#orders)
9. [Payments](#payments)
10. [Delivery](#delivery)
11. [POS](#pos)
12. [CRM](#crm)
13. [Marketing](#marketing)
14. [Notifications](#notifications)
15. [Reports](#reports)
16. [Roles, Permissions & RBAC](#roles-permissions--rbac)
17. [Platform Rules](#platform-rules)
18. [Decision Tables](#decision-tables)
19. [Business Matrices](#business-matrices)
20. [Edge Cases](#edge-cases)
21. [Business Glossary](#business-glossary)
22. [Conclusion](#conclusion)

---

## Document Conventions

### Full Rule Format

The most consequential rule in each domain is documented in full using this template:

| Field | Meaning |
|---|---|
| Rule ID | Unique, permanent identifier (e.g., `CUST-001`) |
| Title | Short name of the rule |
| Description | What the rule states |
| Purpose | Why the rule exists |
| Business Context | The circumstance that makes this rule necessary |
| Actors | Who is involved |
| Preconditions | What must be true before the rule can apply |
| Trigger | The event that invokes the rule |
| Normal Flow | The expected, successful sequence |
| Alternative Flow | Valid, non-default sequences |
| Exception Flow | What happens when something goes wrong |
| Postconditions | What must be true afterward |
| Validation Rules | Constraints that must hold |
| Business Constraints | Non-negotiable business limits |
| Permissions | Who may invoke or is affected |
| Notifications | Who is informed, and when |
| Audit Requirements | What must be logged |
| Reports Affected | Which reports change as a result |
| Future Considerations | Known ways this rule may evolve |
| Related Rules | Cross-references |

### Condensed Rule Format

Secondary rules within each domain are listed in a **condensed rules table** with the columns: Rule ID, Title, Description, Actors, Key Conditions, Exceptions, Permissions, Notifications. Condensed rules carry the same authority as fully documented rules — the condensed format only reduces repetition, not rigor.

### Impact Tags

Every domain section closes with a short **Business / Customer / Operational Impact** note explaining why the domain's rules matter in practice.

---

## State Machines

### Merchant Lifecycle
```mermaid
stateDiagram-v2
    [*] --> PendingApproval: Registers
    PendingApproval --> Approved: Verified
    PendingApproval --> Rejected: Fails verification
    Approved --> Active: Store created
    Active --> Suspended: Violation / Admin action
    Suspended --> Active: Reactivated
    Suspended --> Terminated: Unresolved violation
    Active --> Terminated: Merchant closes account
    Rejected --> [*]
    Terminated --> [*]
```

### Store Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Draft: Merchant creates store
    Draft --> PendingApproval: Submitted
    PendingApproval --> Approved: Passes review
    PendingApproval --> Rejected: Fails review
    Approved --> Open: Within operating hours
    Open --> Closed: Outside operating hours / manual closure
    Closed --> Open: Reopens
    Approved --> Suspended: Violation
    Suspended --> Approved: Reactivated
    Approved --> Permanently Closed: Merchant closes store
    Rejected --> [*]
    "Permanently Closed" --> [*]
```

### Product Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Draft: Merchant creates product
    Draft --> PendingApproval: Submitted
    PendingApproval --> Active: Approved
    PendingApproval --> Rejected: Fails review
    Active --> OutOfStock: Stock reaches zero
    OutOfStock --> Active: Restocked
    Active --> Delisted: Merchant removes
    Active --> Suspended: Violation
    Suspended --> Active: Reinstated
    Rejected --> [*]
    Delisted --> [*]
```

### Order Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Created: Customer places order
    Created --> PaymentPending: Awaiting payment
    PaymentPending --> Confirmed: Payment verified
    PaymentPending --> Cancelled: Payment fails / times out
    Confirmed --> Preparing: Merchant accepts
    Confirmed --> Cancelled: Merchant rejects / customer cancels within window
    Preparing --> ReadyForFulfillment: Prepared
    ReadyForFulfillment --> OutForDelivery: Rider assigned & picked up
    ReadyForFulfillment --> ReadyForPickup: Customer pickup order
    OutForDelivery --> Delivered: Confirmed by customer
    OutForDelivery --> DeliveryFailed: Delivery attempt fails
    DeliveryFailed --> OutForDelivery: Redelivery scheduled
    DeliveryFailed --> Cancelled: Redelivery exhausted
    ReadyForPickup --> Completed: Picked up
    Delivered --> Completed: Order closed
    Cancelled --> [*]
    Completed --> [*]
```

### Payment Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Initiated: Customer selects payment method
    Initiated --> Processing: Submitted to payment method
    Processing --> Confirmed: Payment method confirms
    Processing --> Failed: Payment method declines/times out
    Confirmed --> Settled: Funds reconciled to merchant payout
    Confirmed --> RefundRequested: Refund initiated
    RefundRequested --> Refunded: Refund completed
    RefundRequested --> RefundDenied: Refund rejected per policy
    Failed --> [*]
    Settled --> [*]
    Refunded --> [*]
    RefundDenied --> [*]
```

### Delivery Lifecycle
```mermaid
stateDiagram-v2
    [*] --> AwaitingAssignment: Order ready for fulfillment
    AwaitingAssignment --> Assigned: Rider accepts
    Assigned --> PickedUp: Rider collects order
    PickedUp --> InTransit: En route to customer
    InTransit --> Delivered: Customer confirms receipt
    InTransit --> FailedAttempt: Customer unavailable / issue
    FailedAttempt --> Assigned: Redelivery scheduled
    FailedAttempt --> ReturnedToMerchant: Redelivery exhausted
    Delivered --> [*]
    ReturnedToMerchant --> [*]
```

### Inventory Lifecycle
```mermaid
stateDiagram-v2
    [*] --> InStock: Stock received
    InStock --> Reserved: Order placed against stock
    Reserved --> Sold: Order confirmed/paid
    Reserved --> InStock: Order cancelled, reservation released
    InStock --> LowStock: Below merchant threshold
    LowStock --> OutOfStock: Reaches zero
    OutOfStock --> InStock: Restocked
    InStock --> Damaged: Marked damaged
    Damaged --> Disposed: Written off
    Sold --> Returned: Customer/merchant return processed
    Returned --> InStock: Restocked after inspection
    Returned --> Disposed: Failed inspection
```

### Purchase Order Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Draft: Merchant creates Purchase Order
    Draft --> Sent: Sent to Supplier
    Sent --> Confirmed: Supplier confirms
    Sent --> Rejected: Supplier declines
    Confirmed --> PartiallyFulfilled: Partial delivery received
    Confirmed --> Fulfilled: Full delivery received
    PartiallyFulfilled --> Fulfilled: Remaining delivery received
    PartiallyFulfilled --> Closed: Merchant closes with shortfall accepted
    Fulfilled --> Closed: Reconciled to Inventory
    Rejected --> [*]
    Closed --> [*]
```

---

## Customer Management

### CUST-001 — Customer Registration (Full)

| Field | Detail |
|---|---|
| Rule ID | CUST-001 |
| Title | Customer Registration |
| Description | An individual may register as a Customer by providing minimum identity and contact information. |
| Purpose | Enables a person to participate in the [Consumer Marketplace](01-PRODUCT.md#marketplace-overview) |
| Business Context | Customers must be identifiable enough to support order accountability and dispute resolution, without creating friction that discourages adoption |
| Actors | Prospective Customer, Platform |
| Preconditions | Individual is not already registered with the same verified contact method |
| Trigger | Individual submits registration information |
| Normal Flow | Information submitted → uniqueness check passes → contact method verified → account created in Active state |
| Alternative Flow | Registration via a merchant-assisted flow (e.g., store staff assists a walk-in customer creating an account) |
| Exception Flow | Duplicate contact method detected → registration blocked, existing-account recovery offered (see [Edge Cases — Duplicate Customer](#edge-cases)) |
| Postconditions | Customer account exists in Active state and may place orders |
| Validation Rules | Contact method (mobile number and/or email) must be unique across all Customer accounts |
| Business Constraints | A Customer must verify at least one contact method before placing a first order |
| Permissions | Self-service; no approval required |
| Notifications | Welcome notification sent upon successful verification |
| Audit Requirements | Registration event, timestamp, and verification method logged |
| Reports Affected | Customer Growth report |
| Future Considerations | Social/identity federation may be introduced without changing the uniqueness constraint |
| Related Rules | CUST-002, CUST-003 |

### Condensed Rules — Customer Management

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| CUST-002 | Customer Login | Customer authenticates using a verified contact method and credential | Customer | Account must be Active, not Suspended | Repeated failed attempts trigger temporary lockout | Self-service | Login-from-new-device alert |
| CUST-003 | Customer Verification | Customer must verify at least one contact channel before ordering | Customer, Platform | Verification code/link confirmed | Expired verification requires re-issue | Self-service | Verification prompt and confirmation |
| CUST-004 | Customer Profile | Customer may maintain name, contact info, and preferences | Customer | Profile fields must pass basic format validation | N/A | Self-service | Confirmation on change to contact info |
| CUST-005 | Customer Addresses | Customer may store one or more delivery addresses | Customer | Address must fall within an active serviced Zone to be usable for delivery | Address outside any serviced Zone is stored but flagged unusable for delivery | Self-service | N/A |

**Business Impact:** Reliable customer identity underpins trust across the entire marketplace. **Customer Impact:** Low-friction registration maximizes adoption in a population with variable digital literacy. **Operational Impact:** Duplicate/unverified accounts increase dispute-handling and fraud burden on [Platform Administrators](#roles-permissions--rbac).

---

## Merchant Management

### MERCH-001 — Merchant Approval (Full)

| Field | Detail |
|---|---|
| Rule ID | MERCH-001 |
| Title | Merchant Approval |
| Description | A registered merchant must pass verification before being permitted to create a store or sell on the platform. |
| Purpose | Protects marketplace trust by ensuring every seller is a legitimate, accountable business — directly upholding [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) |
| Business Context | Unverified sellers introduce fraud, counterfeit, and non-fulfillment risk that damages trust for every other actor |
| Actors | Prospective Merchant, Platform Administrator |
| Preconditions | Merchant has completed registration with required business information |
| Trigger | Merchant submits registration for review |
| Normal Flow | Submission received → Administrator reviews business information → Approved → Merchant may proceed to Store Creation |
| Alternative Flow | Additional information requested before a decision is made |
| Exception Flow | Registration Rejected → Merchant notified with reason and may resubmit corrected information |
| Postconditions | Merchant record transitions to Approved or Rejected per [Merchant Lifecycle](#state-machines) |
| Validation Rules | Business information must be complete and internally consistent (e.g., name, ownership, location) |
| Business Constraints | No merchant may sell before Approval is granted, regardless of urgency |
| Permissions | Only Platform Administrators and Super Administrators may approve or reject |
| Notifications | Merchant notified of decision; Administrator notified of new submissions |
| Audit Requirements | Reviewer identity, decision, and reason logged permanently |
| Reports Affected | Merchant Growth report, Platform report |
| Future Considerations | Approval criteria may tighten or loosen per market as trust data accumulates |
| Related Rules | MERCH-002, MERCH-003, STORE-001 |

### Condensed Rules — Merchant Management

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| MERCH-002 | Merchant Registration | Business submits information to begin onboarding | Merchant | Must not duplicate an existing merchant identity | Duplicate detected → registration blocked (see [Edge Cases](#edge-cases)) | Self-service | Submission received confirmation |
| MERCH-003 | Merchant Suspension | Merchant access is temporarily revoked for a policy violation | Merchant, Admin | Violation confirmed per [Platform Rules](#platform-rules) | Merchant may appeal | Admin, Super Admin | Merchant notified with reason |
| MERCH-004 | Merchant Reactivation | A suspended merchant is restored to Active status | Merchant, Admin | Underlying violation resolved | Repeated violations may block reactivation | Admin, Super Admin | Merchant notified |

**Business Impact:** Merchant vetting is the foundation of marketplace trust. **Customer Impact:** Customers can trust that any visible merchant has been verified. **Operational Impact:** Approval and suspension workflows are the primary lever Administrators use to protect market health.

---

## Store Management

### STORE-001 — Store Approval (Full)

| Field | Detail |
|---|---|
| Rule ID | STORE-001 |
| Title | Store Approval |
| Description | A store created by an Approved Merchant must pass review before becoming discoverable to Customers. |
| Purpose | Ensures every discoverable storefront meets baseline presentation and policy standards |
| Business Context | Distinguishes an internal draft from a public-facing marketplace presence |
| Actors | Merchant, Platform Administrator |
| Preconditions | Merchant is in Approved/Active state |
| Trigger | Merchant submits a completed store for review |
| Normal Flow | Store submitted → reviewed → Approved → store becomes discoverable subject to [Store Operating Hours](#condensed-rules--store-management) |
| Alternative Flow | Minor corrections requested before approval |
| Exception Flow | Store Rejected → Merchant notified with reason |
| Postconditions | Store transitions per [Store Lifecycle](#state-machines) |
| Validation Rules | Store must have a category, location, and at least one product before submission |
| Business Constraints | A store cannot be discoverable while in Draft or Rejected state |
| Permissions | Administrators and Super Administrators approve/reject |
| Notifications | Merchant notified of outcome |
| Audit Requirements | Reviewer, decision, and reason logged |
| Reports Affected | Merchant report, Platform report |
| Future Considerations | Category-specific review criteria may be introduced |
| Related Rules | MERCH-001, PROD-001 |

### Condensed Rules — Store Management

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| STORE-002 | Store Creation | Approved Merchant creates a store profile | Merchant | Merchant must be Active | N/A | Merchant | N/A |
| STORE-003 | Store Status | Store reflects Open/Closed based on hours and manual override | Merchant, Platform | Must respect Operating Hours unless manually overridden | N/A | Merchant | Customer sees live status |
| STORE-004 | Store Operating Hours | Merchant defines hours during which the store accepts orders | Merchant | Hours must be internally consistent (no overlapping/invalid ranges) | Orders placed outside hours are blocked at checkout | Merchant | N/A |
| STORE-005 | Store Closure | Merchant permanently closes a store | Merchant | No open, unfulfilled orders remain | Open orders must be resolved or transferred before closure completes | Merchant | Customers with pending orders notified |

**Business Impact:** Store-level review protects the integrity of the hyperlocal marketplace at the unit customers actually browse. **Customer Impact:** Customers can trust that a visible, open store is real and currently able to fulfill. **Operational Impact:** Operating-hours enforcement prevents undeliverable orders from ever being placed.

---

## Products

### PROD-001 — Product Approval (Full)

| Field | Detail |
|---|---|
| Rule ID | PROD-001 |
| Title | Product Approval |
| Description | A product listed by a Merchant must meet baseline listing standards before becoming visible to Customers. |
| Purpose | Prevents misleading, prohibited, or malformed listings from reaching Customers |
| Business Context | Product-level trust compounds store-level and merchant-level trust |
| Actors | Merchant, Platform Administrator (spot review), Platform (automated checks) |
| Preconditions | Merchant's store is Approved |
| Trigger | Merchant submits a new or edited product listing |
| Normal Flow | Listing submitted → baseline checks pass → product becomes Active |
| Alternative Flow | Routine listings from an established, low-risk merchant may be approved automatically; new/high-risk merchants may require manual review |
| Exception Flow | Listing fails checks → returned to Merchant with reason |
| Postconditions | Product transitions per [Product Lifecycle](#state-machines) |
| Validation Rules | Product must have a name, category, price, and at least one unit of available stock, or be explicitly marked pre-order |
| Business Constraints | Prohibited categories (illegal, unsafe, or regulated goods without required documentation) are never approved |
| Permissions | Merchant submits; Administrator/automated check approves |
| Notifications | Merchant notified of outcome |
| Audit Requirements | Submission and decision logged |
| Reports Affected | Inventory report, Sales report |
| Future Considerations | Automated review may expand in scope as [Future AI](01-PRODUCT.md#core-product-modules) capability matures |
| Related Rules | PROD-002, PROD-003, INV-001 |

### Condensed Rules — Products

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| PROD-002 | Product Availability | Product visibility reflects current stock and store status | Merchant, Platform | Out-of-stock products are shown but not orderable | N/A | System-derived | Merchant alerted at low stock |
| PROD-003 | Pricing | Merchant sets and may change product price | Merchant | Price must be a positive value | Price changes do not retroactively affect placed orders | Merchant | N/A |
| PROD-004 | Discounts | Merchant may apply a temporary reduced price to a **single** Product (see MKT-002 for multi-product Promotions) | Merchant | Discount must have a defined start/end and cannot result in a negative price | Expired discounts revert automatically | Merchant | Customer sees discounted price at browse/checkout |
| PROD-005 | Variants | A product may have variations (e.g., size, flavor) with independent stock | Merchant | Each variant tracked independently for stock purposes | Variant out-of-stock does not hide the base product | Merchant | N/A |
| PROD-006 | Categories | Products are organized under a controlled category taxonomy | Merchant, Platform | Category must exist in the platform's approved taxonomy | New category requests are reviewed before availability | Merchant selects; Platform maintains taxonomy | N/A |

> **Callout — Discount vs. Promotion Precedence (resolves PROD-004/MKT-002 overlap):** A Discount (PROD-004) and a Promotion (MKT-002) are two distinct mechanisms owned by two different domains — Discount is a single-Product, Merchant-set price override owned by Catalog; Promotion is a multi-Product, time-bound campaign owned by Marketing. If both are simultaneously active on the same Product, **only one price adjustment applies at checkout, never both stacked**: the more specific mechanism (Discount) takes precedence over the broader one (Promotion) unless the Merchant has explicitly configured stacking. This mirrors MKT-002's "never stacked without explicit merchant configuration" rule and is binding on both PROD-004 and MKT-002.

**Business Impact:** Product-level rules protect the accuracy of the catalog customers rely on. **Customer Impact:** What a customer sees reflects what a merchant can actually fulfill. **Operational Impact:** Poor product data quality is the leading cause of order disputes; these rules exist to prevent that at the source.

---

## Inventory

### INV-001 — Stock Reservations (Full)

| Field | Detail |
|---|---|
| Rule ID | INV-001 |
| Title | Stock Reservations |
| Description | Placing an order reserves the ordered quantity of stock so it cannot be sold twice. |
| Purpose | Prevents overselling across simultaneous online and in-person (POS) sales channels |
| Business Context | A merchant sells through both the marketplace and the counter simultaneously; stock must reflect one true state |
| Actors | Customer, Merchant, Platform |
| Preconditions | Sufficient unreserved stock exists at order placement |
| Trigger | Order is created (marketplace) or sale is recorded (POS) |
| Normal Flow | Stock checked → sufficient → quantity reserved → order/sale proceeds |
| Alternative Flow | Offline POS sale reserves stock locally, reconciled centrally once connectivity returns (see [POS](#pos)) |
| Exception Flow | Insufficient stock → order/sale blocked with a clear out-of-stock message |
| Postconditions | Reserved stock is deducted from sellable stock until the order is confirmed (converted to Sold) or released (cancelled) |
| Validation Rules | Reserved quantity can never exceed available stock |
| Business Constraints | Reservations must expire and release automatically if payment is not completed within the applicable order-expiration window (see ORD-003) |
| Permissions | System-enforced; not manually overridable by Merchant |
| Notifications | Merchant alerted when stock crosses low-stock threshold |
| Audit Requirements | Every reservation, confirmation, and release logged with order reference |
| Reports Affected | Inventory report, Sales report |
| Future Considerations | Cross-store/warehouse-shared stock pools may require reservation logic to span multiple stock locations |
| Related Rules | ORD-001, ORD-003, INV-002 |

### Condensed Rules — Inventory

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| INV-002 | Stock Levels | Merchant maintains current on-hand quantity per product/variant | Merchant | Cannot be negative | System correction if reconciliation detects drift | Merchant | Low-stock alert |
| INV-003 | Stock Adjustments | Merchant manually corrects stock (recount, spoilage, etc.) | Merchant, Warehouse Staff | Reason must be recorded | Large adjustments may be flagged for review | Merchant, Warehouse Staff | N/A |
| INV-004 | Returns | Returned stock re-enters inventory after inspection | Merchant | Item must pass condition check | Failed inspection routes to Damaged Inventory | Merchant | Customer notified of return outcome |
| INV-005 | Damaged Inventory | Damaged stock is removed from sellable inventory | Merchant, Warehouse Staff | Must be logged with reason | N/A | Merchant, Warehouse Staff | N/A |
| INV-006 | Transfers | Stock is moved between warehouse and store locations | Merchant, Warehouse Staff | Destination must accept quantity before source deducts | Discrepancy triggers reconciliation flag | Merchant, Warehouse Staff | N/A |
| INV-007 | Warehouses | A warehouse holds stock on behalf of one or more merchant locations | Warehouse Staff | Stock movement must be attributable to a specific merchant/store | N/A | Warehouse Staff | N/A |
| INV-008 | Suppliers | Supplier fulfillment updates merchant-facing incoming stock | Supplier, Merchant | Supplier order must be confirmed before stock is expected | Non-fulfillment flagged to Merchant | Supplier, Merchant | Merchant notified of fulfillment status |
| INV-009 | Purchase Order Lifecycle | A Merchant's stock order to a Supplier progresses through the [Purchase Order Lifecycle](#purchase-order-lifecycle) from Draft through Closed | Merchant, Supplier | Cannot move to Confirmed without Supplier acceptance (see INV-008) | Partial fulfillment is recorded, not treated as a failure; a Merchant may accept a shortfall and Close a Purchase Order without full fulfillment | Merchant creates/closes; Supplier confirms/fulfills | Merchant notified at each state transition |

**Business Impact:** Inventory accuracy is the single largest determinant of whether a merchant trusts the platform. **Customer Impact:** Customers rarely order something the merchant cannot actually provide. **Operational Impact:** Reservation and reconciliation logic is the mechanism that makes Offline POS trustworthy (see [POS](#pos)).

---

## Orders

### ORD-001 — Order Creation (Full)

| Field | Detail |
|---|---|
| Rule ID | ORD-001 |
| Title | Order Creation |
| Description | A Customer creates an order by selecting products from a single store and confirming intent to purchase. |
| Purpose | Formalizes a purchase intent into a trackable, accountable transaction |
| Business Context | Anchors every downstream payment, fulfillment, and delivery obligation |
| Actors | Customer, Merchant, Platform |
| Preconditions | Store is Open; all items have sufficient available stock |
| Trigger | Customer confirms checkout |
| Normal Flow | Cart validated → stock reserved (INV-001) → order created in Created state → proceeds to payment |
| Alternative Flow | Order created for in-person pickup rather than delivery |
| Exception Flow | Store closes or stock becomes unavailable mid-checkout → order blocked, customer informed |
| Postconditions | Order exists in Created/PaymentPending state |
| Validation Rules | All items must belong to the same store; quantities must not exceed available stock |
| Business Constraints | An order cannot be created against a Suspended or Closed store |
| Permissions | Customer initiates; Merchant cannot create an order on a customer's behalf without explicit request (e.g., POS assist) |
| Notifications | Merchant notified of new order |
| Audit Requirements | Order creation, items, and price at time of order logged immutably |
| Reports Affected | Sales report, Order metrics |
| Future Considerations | Multi-store cart/checkout is explicitly out of scope per [01-PRODUCT.md § Out of Scope](01-PRODUCT.md#out-of-scope) |
| Related Rules | INV-001, PAY-001, ORD-003 |

### Condensed Rules — Orders

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| ORD-002 | Order Cancellation | Customer or Merchant cancels an order before it is fulfilled | Customer, Merchant | Only allowed before Preparing state begins (see [Decision Tables](#decision-tables)) | Cancellation after preparation requires Merchant consent | Customer, Merchant | Both parties notified |
| ORD-003 | Order Expiration | Unpaid order is automatically cancelled after a defined window | Platform | Payment not confirmed within window | Reserved stock released (INV-001) | System | Customer notified |
| ORD-004 | Order Modification | Customer requests item/quantity change before preparation | Customer, Merchant | Merchant must accept modification | Merchant may reject; original order stands | Merchant approval required | Customer notified of outcome |
| ORD-005 | Order Status | Order reflects a single authoritative status visible to all relevant actors | Customer, Merchant, Rider | Status transitions must follow [Order Lifecycle](#state-machines) | Invalid transitions are rejected | System-enforced | Status-change notification to relevant actors |
| ORD-006 | Partial Fulfillment | Merchant fulfills only part of an order due to unavailability | Merchant | Customer notified and offered adjustment/refund for unfulfilled portion | Full order remains Cancelled if customer declines partial | Merchant | Customer notified with choice |
| ORD-007 | Order Completion | Order is marked complete after delivery/pickup confirmation | Customer, Rider | Delivered/picked-up confirmation received | Disputed completion routes to Admin | System, Customer confirms | Merchant notified of completion |
| ORD-008 | Discount Application | Any applicable Discount (PROD-004) or Promotion (MKT-002) is computed once at Order creation and recorded as an explicit, itemized adjustment on the Order — never silently absorbed into Order Item line prices | Customer, Platform | Order total must equal the sum of Order Item line totals **plus** the recorded discount adjustment (per ORD-001) | If the underlying Discount/Promotion expires or is deactivated after the Order is created, the already-applied adjustment is not retroactively reversed | System-applied at Order creation | Customer sees the itemized discount on the Order |

> **Callout — Order Item Modification vs. Immutability (resolves apparent conflict with Order Item's data record):** ORD-004 permits item/quantity modification any time **before Preparing begins** (i.e., including while an Order is Confirmed). Each such modification is recorded as a new Order Item version rather than an overwrite, so the Order retains a complete, auditable history of what was requested versus what was ultimately fulfilled. An Order Item is only fully immutable once the Order enters Preparing.

**Business Impact:** Orders are the unit of value exchange the entire platform exists to make trustworthy. **Customer Impact:** Clear status and cancellation rules prevent confusion and disputes. **Operational Impact:** Order-expiration and partial-fulfillment rules prevent stock and payment states from drifting out of sync.

---

## Payments

### PAY-001 — Payment Verification (Full)

| Field | Detail |
|---|---|
| Rule ID | PAY-001 |
| Title | Payment Verification |
| Description | An order only proceeds to Merchant fulfillment once payment is confirmed by the applicable payment method, or is explicitly Cash on Delivery. |
| Purpose | Protects merchants from fulfilling unpaid orders and customers from being charged for unfulfilled ones |
| Business Context | Multiple payment methods (GCash, Maya, Cash on Delivery) carry different confirmation timing and risk |
| Actors | Customer, Merchant, Platform |
| Preconditions | Order exists in PaymentPending state |
| Trigger | Customer completes a payment action, or selects Cash on Delivery |
| Normal Flow | Payment submitted → payment method confirms → order moves to Confirmed |
| Alternative Flow | Cash on Delivery orders move to Confirmed immediately, with payment collected at delivery/pickup |
| Exception Flow | Payment method declines or times out → order returns to PaymentPending or expires per ORD-003 |
| Postconditions | Order is Confirmed only when payment is verified or COD is validly selected |
| Validation Rules | Confirmed payment amount must match order total exactly |
| Business Constraints | Merchant is never instructed to fulfill an order whose payment is not Confirmed (COD excepted by design) |
| Permissions | System-verified; no manual override by Merchant |
| Notifications | Customer and Merchant notified of confirmation or failure |
| Audit Requirements | Payment method, amount, and confirmation timestamp logged |
| Reports Affected | Financial report, Sales report |
| Future Considerations | Additional payment methods may be added without changing the confirmation-before-fulfillment constraint |
| Related Rules | PAY-002, PAY-003, PAY-004, ORD-001 |

### Condensed Rules — Payments

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| PAY-002 | GCash | Payment confirmed via GCash confirmation | Customer, Platform | Confirmation received from GCash | Timeout treated as Failed | System | Customer notified |
| PAY-003 | Maya | Payment confirmed via Maya confirmation | Customer, Platform | Confirmation received from Maya | Timeout treated as Failed | System | Customer notified |
| PAY-004 | Cash on Delivery | Customer pays rider/merchant at fulfillment | Customer, Rider/Merchant | Order marked Confirmed at placement; cash collected at fulfillment | Non-payment at delivery is a Delivery Failure exception (see [Edge Cases](#edge-cases)) | Rider/Merchant collects | Merchant notified of collection |
| PAY-005 | Failed Payments | Payment attempt does not complete | Customer, Platform | Order remains PaymentPending until retried or expired | Repeated failures may flag account for review | System | Customer notified with retry option |
| PAY-006 | Refunds | Funds are returned to Customer per policy | Customer, Merchant, Admin | Valid reason required (see [Decision Tables](#decision-tables)) | Disputed refunds escalate to Admin | Merchant initiates; Admin resolves disputes | Customer notified of refund status |

**Business Impact:** Payment rules define the trust boundary between money changing hands and goods changing hands. **Customer Impact:** Customers are protected from paying for undelivered goods. **Operational Impact:** COD introduces a collection-risk exception path that Delivery and Admin rules must account for.

---

## Delivery

### DEL-001 — Delivery Assignment (Full)

| Field | Detail |
|---|---|
| Rule ID | DEL-001 |
| Title | Delivery Assignment |
| Description | A Confirmed, prepared order requiring delivery is offered to an available Rider. |
| Purpose | Connects merchant fulfillment capacity with rider fulfillment capability, per [00-VISION.md § Strategic Pillars — Logistics](00-VISION.md#strategic-pillars) |
| Business Context | Riders operate independently; assignment must be fair and timely |
| Actors | Merchant, Rider, Platform |
| Preconditions | Order is ReadyForFulfillment and requires delivery (not pickup) |
| Trigger | Order reaches ReadyForFulfillment |
| Normal Flow | Order offered to available Rider(s) → Rider accepts → order moves to OutForDelivery |
| Alternative Flow | No Rider accepts within a defined window → order re-offered or escalated to Admin |
| Exception Flow | Rider accepts but cannot complete pickup → order returned to assignment pool |
| Postconditions | Order is associated with exactly one active Rider assignment at a time |
| Validation Rules | A Rider may not be assigned an order they have already declined without a state change |
| Business Constraints | Assignment must not indefinitely block an order — see ORD-006/Edge Cases for unresolved assignment |
| Permissions | Rider accepts/declines; Merchant cannot force-assign a specific Rider |
| Notifications | Rider notified of offer; Customer notified once assigned |
| Audit Requirements | Offer, acceptance/decline, and reassignment events logged |
| Reports Affected | Operational metrics (delivery success rate) |
| Future Considerations | Assignment logic may account for proximity/rating as the rider pool matures |
| Related Rules | DEL-002, DEL-003, DEL-004 |

### Condensed Rules — Delivery

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| DEL-002 | Delivery Tracking | Customer and Merchant can see live delivery status | Customer, Merchant, Rider | Status must reflect [Delivery Lifecycle](#state-machines) | N/A | System-derived | Status updates pushed on change |
| DEL-003 | Delivery Completion | Delivery is confirmed complete by Customer or automatic confirmation | Customer, Rider | Customer confirmation or defined auto-confirm window elapses | Disputed completion escalates to Admin | Customer confirms | Merchant notified of completion |
| DEL-004 | Delivery Failure | Delivery attempt cannot be completed | Rider | Valid failure reason recorded (customer unavailable, wrong address, refused) | Repeated failures trigger Redelivery or Cancellation per ORD-002 | Rider records | Customer and Merchant notified |
| DEL-005 | Redelivery | A failed delivery is re-attempted | Rider, Merchant | Limited to a defined maximum number of attempts | Exhausted attempts route to Order Cancellation/Refund | Rider, Merchant | Customer notified of new attempt |
| DEL-006 | Inventory Synchronization | Delivery outcomes reconcile back to inventory state | Platform | Failed/returned delivery restores stock per INV rules | N/A | System | N/A |

**Business Impact:** Reliable delivery is what makes eBalangay a full commerce loop rather than just a catalog. **Customer Impact:** Predictable delivery status reduces anxiety and disputes. **Operational Impact:** Delivery failure and redelivery rules bound how long an order can remain unresolved.

---

## POS

### POS-001 — Offline POS (Full)

| Field | Detail |
|---|---|
| Rule ID | POS-001 |
| Title | Offline POS |
| Description | A Merchant may record a sale at the counter with no active connectivity; the sale is fully valid at the moment it is recorded. |
| Purpose | Directly upholds [00-VISION.md § Guiding Principles — Offline-first](00-VISION.md#guiding-principles); a lost sale due to connectivity is treated as a critical business failure |
| Business Context | Philippine MSME environments frequently experience intermittent connectivity |
| Actors | Merchant, Store Employee |
| Preconditions | Product and sufficient stock exist in the merchant's last-known local record |
| Trigger | A sale is completed at the counter without connectivity |
| Normal Flow | Sale recorded locally → local stock decremented → sale queued for synchronization |
| Alternative Flow | Multiple offline sales are queued in sequence before connectivity returns |
| Exception Flow | Local stock is insufficient per last-known record → sale may still be recorded per merchant override, flagged for reconciliation |
| Postconditions | Sale exists as a valid, completed transaction regardless of connectivity state at time of sale |
| Validation Rules | Every offline sale must carry a reliable local timestamp for correct sequencing at sync time |
| Business Constraints | An offline sale is never invalidated after the fact solely because of a later-discovered stock conflict — see POS-002 and Edge Cases |
| Permissions | Merchant, Store Employee (scoped) |
| Notifications | Merchant alerted if reconciliation produces a stock conflict |
| Audit Requirements | Every offline sale logged locally with eventual sync confirmation logged centrally |
| Reports Affected | Sales report, Inventory report |
| Future Considerations | Extended offline duration support as rural connectivity data accumulates |
| Related Rules | POS-002, INV-001, INV-003 |

### Condensed Rules — POS

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| POS-002 | POS Synchronization | Queued offline sales are reconciled to the central record once connectivity returns | Platform | Sales applied in original local sequence | Stock conflicts flagged for Merchant review, never silently discarded | System | Merchant notified of any conflict |
| POS-003 | Receipts | A receipt is generated for every POS sale, online or offline | Merchant, Customer | Must reflect items, price, and payment method at time of sale | N/A | System-generated | Provided to Customer at sale |
| POS-004 | Returns | Customer returns a POS-purchased item | Merchant | Subject to Merchant's stated return policy | No stated policy defaults to platform baseline policy | Merchant | N/A |
| POS-005 | Refunds | Merchant refunds a POS sale | Merchant | Refund method must be traceable | Cash refunds require Merchant-recorded confirmation | Merchant | Customer receives confirmation |

**Business Impact:** Offline POS is the single feature most directly tied to merchant trust in unreliable-connectivity areas. **Customer Impact:** In-person buying experience is unaffected by backend connectivity. **Operational Impact:** Synchronization conflict-handling is the most sensitive process in the entire rulebook — see [Edge Cases — Offline POS During Internet Outage](#edge-cases).

---

## CRM

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| CRM-001 | Customers | Merchant maintains recognition of repeat customers | Merchant | Based on verified order history with that merchant | N/A | Merchant | N/A |
| CRM-002 | Loyalty | Merchant may define a repeat-purchase recognition scheme | Merchant | Must be clearly stated to Customers before applying | Retroactive changes cannot revoke already-earned status | Merchant | Customer notified of status changes |
| CRM-003 | Rewards | Customer redeems accumulated loyalty benefit | Customer | Sufficient accumulated balance/status | Expired rewards are void per stated terms | Customer redeems; Merchant honors | Customer notified of redemption |

**Business Impact:** CRM converts one-time buyers into a merchant's durable customer base. **Customer Impact:** Repeat customers receive recognized, consistent treatment. **Operational Impact:** Loyalty terms must be transparent to avoid disputes over honored benefits.

---

## Marketing

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| MKT-001 | Coupons | Merchant issues a code granting a defined discount | Merchant, Customer | Must have defined validity window and usage limit | Expired/exhausted coupons are rejected at checkout | Merchant issues | Customer notified of validity |
| MKT-002 | Promotions | Merchant runs a time-bound offer across **multiple** products (see PROD-004 for single-Product Discounts, and the Discount/Promotion precedence callout in [Products](#products)) | Merchant | Must not create a negative effective price | Overlapping promotions apply the single best-defined discount, never stacked without explicit merchant configuration | Merchant | Customer sees active promotion at browse |
| MKT-003 | Campaigns | Merchant reaches past customers with a message/offer | Merchant | Recipients must be existing customers of that merchant | Customer may opt out | Merchant | Customer receives campaign message |

**Business Impact:** Marketing tools help merchants generate demand beyond passive discovery. **Customer Impact:** Offers must be honest and honored exactly as stated. **Operational Impact:** Coupon/promotion validation prevents financial loss from invalid redemption at checkout.

---

## Notifications

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| NOTIF-001 | Push Notifications | Real-time in-app/device alerts for time-sensitive events | All actors | Delivered only for events relevant to the actor's role | Failure to deliver does not alter the underlying business state | System | N/A (is the notification) |
| NOTIF-002 | SMS | Text-message alerts for critical events reaching low-connectivity users | Customer, Merchant, Rider | Used for events where push cannot be assumed reliable | N/A | System | N/A |
| NOTIF-003 | Email | Non-urgent or record-keeping communications | Customer, Merchant | Used for confirmations and summaries, not time-critical alerts | N/A | System | N/A |
| NOTIF-004 | In-App | Persistent, reviewable notification history within the product | All actors | Retained per [Data Retention](#platform-rules) policy | N/A | System | N/A |

**Business Impact:** Timely notification is what makes a distributed, multi-actor transaction feel coordinated rather than opaque. **Customer Impact:** Customers are never left wondering about order status. **Operational Impact:** Channel selection (push/SMS/email) must account for the same connectivity constraints that motivate Offline POS.

---

## Reports

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| REP-001 | Sales | Reflects completed and in-progress sales activity | Merchant | Must reconcile with Order and POS records | N/A | Merchant, Admin | N/A |
| REP-002 | Inventory | Reflects current and historical stock state | Merchant, Warehouse Staff | Must reconcile with INV rules | N/A | Merchant, Admin | N/A |
| REP-003 | Financial | Reflects payments, refunds, and payouts | Merchant, Admin | Must reconcile with PAY rules | N/A | Merchant, Admin, Super Admin | N/A |
| REP-004 | Merchant | Reflects an individual merchant's operational health | Admin | Aggregates Sales, Inventory, Financial for one merchant | N/A | Admin, Super Admin | N/A |
| REP-005 | Platform | Reflects overall market health across merchants | Admin, Super Admin | Aggregates across all Merchant reports in a market | N/A | Admin, Super Admin | N/A |

**Business Impact:** Reports are how every stakeholder — from a single merchant to a Super Administrator — verifies the business is functioning as the rules intend. **Customer Impact:** Indirect — sound reporting sustains merchant and platform decisions that affect customer experience. **Operational Impact:** Every report must be traceable back to the specific rules that generated its underlying data.

---

## Roles, Permissions & RBAC

Roles map directly to the actors defined in [01-PRODUCT.md § Customer Segments](01-PRODUCT.md#customer-segments). Permissions are additive within a merchant's own scope and never cross into another merchant's data.

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| RBAC-001 | Roles | Every actor holds exactly one primary role at a time within a given context | All | Role determines default permission set | A person may hold different roles in different contexts (e.g., Store Employee at one store, Customer elsewhere) | System-assigned at context | N/A |
| RBAC-002 | Permissions | Each role is granted the minimum permissions needed for its function | All | Permissions are scoped to the actor's own store/order/account | Elevated access requires an explicit role change, never an ad hoc grant | Admin, Super Admin manage role assignment | N/A |
| RBAC-003 | Administrators | Operate within an assigned market/region | Admin | Cannot act outside assigned scope without Super Admin grant | N/A | Super Admin assigns | N/A |
| RBAC-004 | Super Administrators | Hold platform-wide authority | Super Admin | Reserved for platform stewardship functions, not day-to-day operations | N/A | Founder/executive assignment | All critical platform actions logged |

**Business Impact:** RBAC is what allows a Medium Business (multiple staff) to operate safely without every employee holding owner-level power. **Customer Impact:** Ensures the right party is accountable for every action taken on an order. **Operational Impact:** Prevents both over-permissioning (security risk) and under-permissioning (operational friction).

---

## Platform Rules

| Rule ID | Title | Description | Actors | Key Conditions | Exceptions | Permissions | Notifications |
|---|---|---|---|---|---|---|---|
| PLAT-001 | Platform Policies | The baseline rules every actor agrees to when joining | All | Published and versioned; changes are never applied retroactively to penalize prior good-faith conduct | N/A | Super Admin owns policy | All actors notified of material policy changes |
| PLAT-002 | Platform Violations | A confirmed breach of policy by any actor | Admin | Requires evidence review before action | Actor may appeal | Admin, Super Admin | Actor notified with reason |
| PLAT-003 | Platform Suspensions | Temporary restriction of an actor's platform access | Admin, Super Admin | Tied to a specific, recorded violation | Reversible upon resolution (MERCH-004) | Admin, Super Admin | Actor notified |
| PLAT-004 | Data Retention | Business and transaction data is retained for a defined minimum period | Platform | Must satisfy dispute-resolution and legal recordkeeping needs | N/A | Super Admin governs policy | N/A |
| PLAT-005 | Audit Logs | Every consequential action across this document is permanently logged | Platform | Logged events are immutable once recorded | N/A | Admin/Super Admin may view; no one may delete | N/A |

**Business Impact:** Platform-level rules are what allow eBalangay to operate consistently as it expands from Butuan to the wider Caraga, Mindanao, and national footprint described in [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy). **Customer Impact:** Consistent enforcement builds trust that the marketplace is fair. **Operational Impact:** Audit logging is the backbone that makes every other rule in this document verifiable after the fact.

---

## Decision Tables

### Can Merchant Edit Product?

| Product State | Has Pending Orders Against It? | Can Edit? |
|---|---|---|
| Draft | N/A | Yes |
| Active | No | Yes |
| Active | Yes (price/description only) | Yes |
| Active | Yes (stock reduction below reserved) | No — must resolve reservations first |
| Suspended | N/A | No |

### Can Customer Cancel Order?

| Order Status | Can Cancel? | Notes |
|---|---|---|
| Created / PaymentPending | Yes | Full cancellation, no payment captured |
| Confirmed (not yet Preparing) | Yes | Full refund if paid |
| Preparing | Only with Merchant consent | Partial cost may apply per Merchant policy |
| OutForDelivery / ReadyForPickup | No | May request return after fulfillment instead |
| Completed | No | Handled via Returns/Refunds process |

### Can Rider Accept Delivery?

| Rider State | Order State | Can Accept? |
|---|---|---|
| Available | ReadyForFulfillment, unassigned | Yes |
| Currently on active delivery | Any | No — must complete or fail current delivery first |
| Suspended | Any | No |

### Can Admin Suspend Merchant?

| Condition | Can Suspend? |
|---|---|
| Confirmed policy violation (PLAT-002) | Yes |
| Unconfirmed complaint under investigation | No — investigation must confirm first, unless risk is severe (see Exception) |
| Severe risk to customer safety/funds pending investigation | Yes, as a precautionary Suspension pending outcome |

### When Can Refund Be Issued?

| Condition | Refund? |
|---|---|
| Order cancelled before Preparing | Yes, automatic |
| Merchant fails to fulfill confirmed order | Yes |
| Delivery fails after exhausted redelivery attempts | Yes |
| Customer simply changes mind post-fulfillment | No, unless Merchant's stated return policy allows |
| Confirmed fraud by Customer | No |

### When Can Stock Be Adjusted?

| Condition | Adjustment Allowed? |
|---|---|
| Physical recount reveals discrepancy | Yes, with reason logged |
| Damaged/spoiled inventory identified | Yes, routed to Damaged Inventory |
| Adjustment would make reserved stock negative | No — reservations must be resolved first |
| Adjustment made without reason code | No — reason is mandatory (INV-003) |

---

## Business Matrices

### Role vs Permission Matrix

| Role | Manage Own Store | Manage Own Products/Inventory | View Own Orders | Fulfill Delivery | Approve Merchants | Suspend Merchants | Platform-Wide Policy |
|---|---|---|---|---|---|---|---|
| Customer | No | No | Own orders only | No | No | No | No |
| Merchant | Yes | Yes | Yes | No | No | No | No |
| Store Employee | Scoped | Scoped | Scoped | No | No | No | No |
| Delivery Rider | No | No | Assigned only | Yes | No | No | No |
| Warehouse Staff | No | Stock movement only | No | No | No | No | No |
| Supplier | No | Own supply orders only | No | No | No | No | No |
| Platform Administrator | View/support all in scope | View/support all in scope | View all in scope | No | Yes | Yes | No |
| Super Administrator | Full | Full | Full | No | Yes | Yes | Yes |

### Order Status Matrix

| Status | Payment Captured? | Stock Reserved? | Customer Can Cancel? | Merchant Can Reject? |
|---|---|---|---|---|
| Created | No | Yes | Yes | N/A |
| PaymentPending | In progress | Yes | Yes | N/A |
| Confirmed | Yes (or COD) | Yes | Yes (with consent past this point) | Yes |
| Preparing | Yes | Yes | With consent | No |
| ReadyForFulfillment/Pickup | Yes | Yes | No | No |
| OutForDelivery | Yes | Converted to Sold | No | No |
| Delivered/Completed | Yes | N/A | No (Return process only) | No |
| Cancelled | Refunded if applicable | Released | N/A | N/A |

### Payment Status Matrix

| Status | Order Can Proceed to Preparing? | Refundable? |
|---|---|---|
| Initiated | No | N/A |
| Processing | No | N/A |
| Confirmed | Yes | Yes |
| Failed | No | N/A |
| Settled | Already proceeded | Yes, via reversal |
| Refunded | No (order cancelled) | Already refunded |

### Inventory Status Matrix

| Status | Sellable? | Counted in Merchant's On-Hand Total? |
|---|---|---|
| InStock | Yes | Yes |
| Reserved | No (already committed) | Yes |
| Sold | No | No |
| LowStock | Yes | Yes |
| OutOfStock | No | No |
| Damaged | No | No |
| Returned (pending inspection) | No | No |

### Merchant Status Matrix

| Status | Can Sell? | Visible to Customers? | Can Be Approved by Admin Action? |
|---|---|---|---|
| PendingApproval | No | No | Yes |
| Approved/Active | Yes | Yes | N/A |
| Suspended | No | No | Reactivation only |
| Rejected | No | No | Resubmission required |
| Terminated | No | No | No |

### Store Status Matrix

| Status | Discoverable? | Can Accept Orders? |
|---|---|---|
| Draft | No | No |
| PendingApproval | No | No |
| Open | Yes | Yes |
| Closed | Yes (visible, not orderable) | No |
| Suspended | No | No |
| Permanently Closed | No | No |

---

## Edge Cases

| Edge Case | Governing Rules | Resolution |
|---|---|---|
| Merchant Deletes Store with Open Orders | STORE-005 | Closure is blocked until all open orders are resolved (fulfilled, cancelled, or refunded) |
| Product Goes Out of Stock Mid-Checkout | INV-001, ORD-001 | Order creation blocked at confirmation; customer informed before payment |
| Payment Times Out | PAY-005, ORD-003 | Order reverts to PaymentPending, then expires per ORD-003 if not retried |
| Double Payment | PAY-001, PAY-006 | Excess payment is automatically refunded once detected; order proceeds normally on the first valid payment |
| Cancelled Delivery | DEL-004, DEL-005, ORD-002 | Treated as Delivery Failure; redelivery attempted before falling back to cancellation/refund |
| Offline POS During Internet Outage | POS-001, POS-002 | Sale recorded and honored at time of sale; any post-sync stock conflict is flagged to Merchant for manual resolution, never silently reversed |
| Inventory Conflict (Reconciliation Mismatch) | INV-003, POS-002 | System never silently overwrites Merchant stock; conflicts are surfaced for Merchant confirmation |
| Duplicate Customer | CUST-001 | Registration blocked on duplicate verified contact method; existing-account recovery offered instead |
| Duplicate Merchant | MERCH-002 | Registration blocked on duplicate verified business identity; existing account flagged for Admin review |
| Expired Coupon | MKT-001 | Rejected at checkout with clear customer-facing reason; no exception for expired codes |
| Invalid Promotion | MKT-002 | Rejected if it would create a negative effective price or violate stacking rule; falls back to standard price |
| Merchant Suspended With Open Orders | MERCH-003, STORE-005, PAY-006 | A Suspension does not leave in-flight Orders stranded: any Order already Confirmed/Preparing at the moment of Suspension is resolved the same way a voluntary Store Closure resolves open orders (fulfilled if already committed to a Rider/pickup in progress, otherwise cancelled and refunded per PAY-006) — the involuntary and urgent nature of a Suspension does not exempt the platform from completing or refunding Orders customers already paid for |

---

## Business Glossary

| Term | Definition |
|---|---|
| Actor | Any role that participates in a business rule (Customer, Merchant, Rider, Admin, etc.) |
| Approval | The formal act by which a Merchant, Store, or Product is authorized to become customer-facing |
| Confirmed Order | An order whose payment has been verified (or validly deferred via COD) |
| Fulfillment | The process of completing an order from acceptance through delivery or pickup |
| Hyperlocal | Anchored to physical proximity between merchant and customer |
| Offline POS | Point-of-sale recording that remains fully valid without connectivity, reconciled once restored |
| Reservation | The temporary hold placed on stock at order creation, preventing overselling |
| RBAC | Role-Based Access Control — permissions determined by an actor's assigned role |
| Redelivery | A subsequent delivery attempt following a failed one, bounded by a maximum attempt count |
| Settlement | The point at which confirmed payment is reconciled into a merchant payout |
| Suspension | A temporary, reversible restriction of an actor's platform access due to a policy violation |
| Violation | A confirmed breach of platform policy by any actor |

---

## Conclusion

This handbook is the permanent record of how the eBalangay business operates — every state an order, product, merchant, or store can be in, every condition that governs a transition, and every exception the business has anticipated. It exists so that no engineer, designer, or AI coding agent ever has to guess at business intent: where this document is silent, escalate and extend it; where implementation disagrees with it, implementation is wrong. As eBalangay expands from Butuan City outward per [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy), this document evolves — but only ever in service of the [Mission](00-VISION.md#mission) and [Non-Negotiables](00-VISION.md#non-negotiables) it was built to protect.
