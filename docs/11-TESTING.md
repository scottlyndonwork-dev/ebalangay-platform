# 11-TESTING.md

**eBalangay — Testing Strategy & Quality Assurance Handbook**

> This is the permanent quality assurance standard for eBalangay. It is subordinate to [00-VISION.md](00-VISION.md) through [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) for *why*, *what*, and *how* code is built, and it is the single authoritative source for how that code is verified. Every feature, bug fix, release, deployment, and refactor must comply with this document.
>
> **Division of labor:** [05-CLAUDE.md § Testing Checklist](05-CLAUDE.md#testing-checklist) and [14-CODING-STANDARDS.md § Quality Gates](14-CODING-STANDARDS.md#quality-gates) reference this document as the authority on testing strategy — they do not define it independently. This document contains **no test code, no test files, and no framework-specific syntax** (Playwright, Jest, Vitest, Cypress) — only strategy, standards, and rationale.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Quality Philosophy](#quality-philosophy)
3. [Engineering Quality Principles](#engineering-quality-principles)
4. [Testing Pyramid](#testing-pyramid)
5. [Test Strategy](#test-strategy)
6. [Unit Testing Standards](#unit-testing-standards)
7. [Integration Testing Standards](#integration-testing-standards)
8. [Contract Testing](#contract-testing)
9. [API Testing Strategy](#api-testing-strategy)
10. [End-to-End Testing Strategy](#end-to-end-testing-strategy)
11. [UI Testing](#ui-testing)
12. [Mobile Testing](#mobile-testing)
13. [Accessibility Testing](#accessibility-testing)
14. [Security Testing](#security-testing)
15. [Performance Testing](#performance-testing)
16. [Offline-First Testing](#offline-first-testing)
17. [Marketplace Testing](#marketplace-testing)
18. [Merchant Dashboard Testing](#merchant-dashboard-testing)
19. [POS Testing](#pos-testing)
20. [Payment Testing](#payment-testing)
21. [Delivery Testing](#delivery-testing)
22. [Database Testing](#database-testing)
23. [Observability Validation](#observability-validation)
24. [CI/CD Testing Pipeline](#cicd-testing-pipeline)
25. [Test Data Management](#test-data-management)
26. [Test Environment Strategy](#test-environment-strategy)
27. [Bug Classification](#bug-classification)
28. [Release Readiness Checklist](#release-readiness-checklist)
29. [Smoke Testing Checklist](#smoke-testing-checklist)
30. [Regression Testing Checklist](#regression-testing-checklist)
31. [Production Validation Checklist](#production-validation-checklist)
32. [Quality Gates](#quality-gates)
33. [Definition of Ready](#definition-of-ready)
34. [Definition of Done](#definition-of-done)
35. [Testing Metrics](#testing-metrics)
36. [Continuous Improvement](#continuous-improvement)

---

## Executive Summary

Every rule eBalangay implements — every state machine, decision table, and edge case in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) — is only as trustworthy as the tests that prove it holds. This document defines how eBalangay verifies its own correctness: what gets tested, at what level, how often, and what "ready to ship" actually means for a platform whose Non-Negotiables (per [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables)) include never losing a sale to a system problem. Testing here is risk-weighted, not uniform — Orders, Payments, Inventory, and Offline POS Synchronization receive the strictest verification on the platform, because they are where a defect does the most damage to merchant trust.

## Quality Philosophy

Quality is verified, not assumed. A feature that "should work" per a code review is not the same as a feature proven to satisfy its governing Rule ID, including its Exception Flow and any relevant Decision Table or Edge Case in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md). Testing exists to make that proof cheap and repeatable, so the platform can expand from Butuan to the Philippines (per [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy)) without each new market re-discovering bugs the last one already found.

## Engineering Quality Principles

| Principle | Application at eBalangay |
|---|---|
| Shift Left Testing | Business rule tests are written alongside the Domain logic that implements them, not after — per [05-CLAUDE.md § Coding Workflow](05-CLAUDE.md#coding-workflow), Test is a fixed step before Document, never an afterthought |
| Risk-Based Testing | Test depth is proportional to business impact: Payments, Orders, and Offline POS Synchronization get the deepest coverage; low-risk Reporting views get proportionally lighter coverage |
| Automation First | Anything that can be automated is automated; manual testing is reserved for exploratory work and judgment calls automation can't make (see [Manual Testing](#testing-pyramid)) |
| Continuous Testing | Tests run on every commit via [CI/CD Testing Pipeline](#cicd-testing-pipeline), not only before a release |
| Fail Fast | A failing test blocks merge immediately — per [14-CODING-STANDARDS.md § Quality Gates](14-CODING-STANDARDS.md#quality-gates), there is no merge on red |
| Test Early | New Bounded Contexts and modules define their test strategy during design (per [05-CLAUDE.md § Thinking Framework](05-CLAUDE.md#thinking-framework) — "Review Testing impact" is a mandatory step), not retrofitted after implementation |
| Security by Verification | Every control in [09-SECURITY.md](09-SECURITY.md) is proven by a test, not merely documented — see [Security Testing](#security-testing) |

---

## Testing Pyramid

```mermaid
flowchart TB
    E2E["End-to-End Tests\n(fewest, slowest, highest confidence)"]
    Contract["Contract Tests"]
    Integration["Integration Tests"]
    Unit["Unit Tests\n(most, fastest, foundational)"]
    Manual["Manual, Visual Regression,\nPerformance, Security, Accessibility\n(targeted, not exhaustive)"]

    Unit --> Integration --> Contract --> E2E
    Manual -.->|Supplements automated layers,\nnever replaces them| E2E
```

| Layer | Purpose | Proportion of Suite |
|---|---|---|
| Unit Tests | Verify Domain logic (Entities, Value Objects, Domain Services) in isolation, per [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) Rule IDs | Largest share — fast, cheap, run on every save |
| Integration Tests | Verify a module's Application Service against real Infrastructure (database, cache) within one Bounded Context | Second largest — proves the module works end-to-end internally |
| Contract Tests | Verify the API shape matches [04-API.md § Module APIs](04-API.md#module-apis) exactly, and that cross-module event contracts hold | Moderate — protects the seams the Modular Monolith depends on |
| End-to-End Tests | Verify a full user journey (per [01-PRODUCT.md § User Journeys](01-PRODUCT.md#user-journeys)) across the real stack | Smallest share — reserved for the critical paths, not every permutation |
| Manual Tests | Exploratory testing, usability judgment for low-technical-literacy personas, anything automation structurally can't judge | Targeted, not exhaustive |
| Visual Regression | Confirms [12-DESIGN-SYSTEM.md § Component Library](12-DESIGN-SYSTEM.md#component-library) renders consistently across changes | Automated, run on UI-affecting PRs |
| Performance Tests | See [Performance Testing](#performance-testing) | Run on a schedule and before major releases |
| Security Tests | See [Security Testing](#security-testing) | Run on every commit (SAST/dependency) and periodically (DAST/pentest) |
| Accessibility Tests | See [Accessibility Testing](#accessibility-testing) | Automated checks on every PR; manual audits periodically |

### Architecture Decision: Pyramid-Shaped, Not Inverted or Diamond-Shaped

| Aspect | Detail |
|---|---|
| WHY | A small team (per [01-PRODUCT.md § Product Constraints](01-PRODUCT.md#product-constraints)) cannot afford a test suite dominated by slow, flaky End-to-End tests |
| Benefits | Fast feedback for most changes (Unit/Integration), with E2E reserved for genuinely cross-cutting confidence on the journeys that matter most |
| Trade-offs | Requires discipline to keep Domain logic unit-testable without Infrastructure dependencies (per [14-CODING-STANDARDS.md § Backend Checklist equivalent](05-CLAUDE.md#backend-checklist)) |
| Success Criteria | A Rule ID change should be provable by a Unit test alone in the common case, without needing to stand up the full stack |
| Future Evolution | As Bounded Contexts are extracted into services (per [02-ARCHITECTURE.md § Future Evolution](02-ARCHITECTURE.md#future-evolution)), Contract Tests grow in importance relative to Integration Tests, since module seams become network seams |

---

## Test Strategy

| Surface | Strategy |
|---|---|
| Frontend | Component-level unit tests for logic-bearing components; Integration tests for data-fetching flows; E2E for [01-PRODUCT.md § User Journeys](01-PRODUCT.md#user-journeys); Visual Regression for [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md) compliance |
| Backend | Unit tests for Domain layer per Bounded Context; Integration tests for Application Services against real PostgreSQL/Redis; Contract tests for every [04-API.md](04-API.md) endpoint |
| Database | Migration tests, transaction/integrity tests per [03-DATABASE.md § Data Integrity Rules](03-DATABASE.md#data-integrity-rules) — see [Database Testing](#database-testing) |
| API | Contract tests against [04-API.md § Module APIs](04-API.md#module-apis); error-shape tests against [04-API.md § Error Handling Standards](04-API.md#error-handling-standards) |
| Authentication | Session lifecycle, password policy, verification flows per [09-SECURITY.md § Authentication Strategy](09-SECURITY.md#authentication-strategy) |
| Authorization | Every Role/permission combination in [13-BUSINESS-RULES.md § Role vs Permission Matrix](13-BUSINESS-RULES.md#business-matrices) is tested for both allow and deny |
| Offline Sync | See [Offline-First Testing](#offline-first-testing) |
| POS | See [POS Testing](#pos-testing) |
| Inventory | Reservation, adjustment, and reconciliation tests per [13-BUSINESS-RULES.md § Inventory](13-BUSINESS-RULES.md#inventory), including the [Inventory Status Matrix](13-BUSINESS-RULES.md#business-matrices) |
| Orders | Full [Order Lifecycle](13-BUSINESS-RULES.md#state-machines) state transition coverage, including invalid-transition rejection |
| Payments | See [Payment Testing](#payment-testing) |
| Delivery | See [Delivery Testing](#delivery-testing) |
| Notifications | Delivery-channel fallback (Push → SMS) and content-correctness tests per [13-BUSINESS-RULES.md § Notifications](13-BUSINESS-RULES.md#notifications) |
| Analytics | Data-accuracy tests reconciling Analytics output against the underlying Order/Payment/Inventory records it aggregates |

---

## Unit Testing Standards

- **Coverage Goals:** every Rule ID in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) has at least one Unit test for its Normal Flow and one for its Exception Flow; raw line-coverage percentage is a secondary signal, not the primary target (see [Testing Metrics](#testing-metrics)).
- **Naming:** test names state the Rule ID and the scenario (e.g., "ORD-002: cannot cancel an Order once Preparing has begun"), so a failing test is self-explanatory without opening the file.
- **Isolation:** Domain logic is tested with no real database, network, or queue dependency — Infrastructure is faked/stubbed at the Repository interface, per [02-ARCHITECTURE.md § Domain-Driven Design](02-ARCHITECTURE.md#domain-driven-design).
- **Mocking:** used only at Infrastructure boundaries (Repositories, external providers); Domain objects are never mocked — they are exercised for real, since they contain the logic under test.
- **Assertions:** assert business outcomes (state transitions, thrown error types) rather than implementation detail (private method calls), so tests survive internal refactors.
- **Edge Cases:** every entry in [13-BUSINESS-RULES.md § Edge Cases](13-BUSINESS-RULES.md#edge-cases) relevant to the module under test has a corresponding Unit or Integration test.

## Integration Testing Standards

Integration tests exercise a Bounded Context's Application Service against real PostgreSQL and Redis instances (via the [Test Environment Strategy](#test-environment-strategy)), verifying that Repository implementations, transactions, and cross-layer wiring behave correctly — this is where [03-DATABASE.md § Data Integrity Rules](03-DATABASE.md#data-integrity-rules) (e.g., Order totals reconciling with line items) are actually proven, since a Unit test's faked Repository cannot catch a real constraint violation.

## Contract Testing

Every endpoint in [04-API.md § Module APIs](04-API.md#module-apis) has a contract test verifying its request/response shape, status codes, and error `code` values match the document exactly. Every Domain/Integration Event named in [02-ARCHITECTURE.md § Event-Driven Architecture](02-ARCHITECTURE.md#event-driven-architecture) has a contract test verifying its published shape, so a producing module can't silently change an event schema a consuming module depends on.

> **Callout:** Contract tests are what make the Modular Monolith's module boundaries (see [02-ARCHITECTURE.md § Modular Monolith Structure](02-ARCHITECTURE.md#modular-monolith-structure)) safe to later extract into independent services — a passing contract test today is the same test that protects a real network call tomorrow.

## API Testing Strategy

API-level tests cover: authentication/authorization enforcement per endpoint, schema validation rejection of malformed input, correct status codes and error shapes per [04-API.md § Error Handling Standards](04-API.md#error-handling-standards), pagination/filtering/sorting behavior per [04-API.md](04-API.md), and Idempotency-Key behavior for every endpoint marked idempotent-sensitive (Order creation, Payment confirmation, POS sync).

## End-to-End Testing Strategy

E2E tests are reserved for the journeys in [01-PRODUCT.md § User Journeys](01-PRODUCT.md#user-journeys) — Consumer, Merchant, Order, Delivery, Inventory, and Offline POS journeys — plus the [01-PRODUCT.md § MVP Definition](01-PRODUCT.md#mvp-definition)'s end-to-end loop (register → list → sell → fulfill → get paid). New E2E tests are added only for a new critical journey, never as the default way to verify a small feature — that discipline is what keeps the [Testing Pyramid](#testing-pyramid) shape intact.

## UI Testing

Component-level tests verify each [12-DESIGN-SYSTEM.md § Component Library](12-DESIGN-SYSTEM.md#component-library) entry renders its documented states (Default, Hover, Disabled, Loading, Error) correctly. Visual Regression tests catch unintended visual drift across releases, run against both light and the [12-DESIGN-SYSTEM.md § Dark Mode Strategy](12-DESIGN-SYSTEM.md#dark-mode-strategy) theme.

## Mobile Testing

> **New in v2.0.** Mobile (per [02-ARCHITECTURE.md § Mobile Architecture](02-ARCHITECTURE.md#mobile-architecture)) is tested against the same [Testing Pyramid](#testing-pyramid) as Web — Unit/Integration/Contract tests are identical, since both platforms share `packages/`. This section covers only what is genuinely platform-specific: rendering, device behavior, and native capability.

| Aspect | Standard |
|---|---|
| Device Compatibility | Automated and manual passes across a representative matrix of Android and iOS versions and screen sizes, weighted toward the low-to-mid-range Android device class actually used by [01-PRODUCT.md § User Personas](01-PRODUCT.md#user-personas), not flagship devices |
| Native Permissions | Every permission prompt (Camera, Location, Notifications) is tested for both the grant and the deny path — a denied permission must degrade the relevant feature gracefully (e.g., Proof of Delivery falls back to a manual note if Camera is denied), never crash or silently fail |
| Push Notifications | Delivery, tap-to-open deep linking, and payload-content-safety (per [09-SECURITY.md § Mobile Security](09-SECURITY.md#mobile-security)) are tested for every Notification type in [13-BUSINESS-RULES.md § Notifications](13-BUSINESS-RULES.md#notifications) |
| Location Services | Rider location accuracy and update frequency are tested against the [13-BUSINESS-RULES.md § Delivery](13-BUSINESS-RULES.md#delivery) tracking requirement, including behavior when location permission is degraded to "while using the app" or denied entirely |
| Offline Synchronization (Mobile) | The same [Offline-First Testing](#offline-first-testing) scenario suite is re-run against Mobile's local queue (per [02-ARCHITECTURE.md § Offline Mobile Strategy](02-ARCHITECTURE.md#offline-mobile-strategy)), including the Rider Delivery-status-update queue specifically |
| OTA Update Safety | An OTA-shipped JavaScript update is tested against the last two native-build versions still in the field, since not every user updates immediately — an OTA update must never assume a native capability introduced in a build some users don't yet have |

**Success Criteria:** no Critical/High severity bug (per [Bug Classification](#bug-classification)) is unique to Mobile and absent from Web test coverage — if one is found, it means the shared package didn't actually cover the scenario, and the gap is closed in the shared test suite, not patched only on Mobile.

---

## Accessibility Testing

| Aspect | Standard |
|---|---|
| WCAG 2.2 AA | Automated contrast/semantic checks run on every UI PR; a manual audit is performed before each major release, per [12-DESIGN-SYSTEM.md § Accessibility](12-DESIGN-SYSTEM.md#accessibility) |
| Keyboard Navigation | Every interactive element on Merchant Dashboard/Admin Console is tested for keyboard-only operability |
| Screen Readers | Spot-checked with a real screen reader for every new component before it's added to [12-DESIGN-SYSTEM.md § Component Library](12-DESIGN-SYSTEM.md#component-library) |
| Color Contrast | Automated contrast checks against the token values in [12-DESIGN-SYSTEM.md § Color System](12-DESIGN-SYSTEM.md#color-system) |

**Success Criteria:** zero WCAG 2.2 AA violations in automated scans before merge; a manual audit finds no critical barrier for the least technically confident persona relevant to the surface (per [01-PRODUCT.md § User Personas](01-PRODUCT.md#user-personas)).

## Security Testing

| Aspect | Standard |
|---|---|
| Authentication | Session expiry, password policy, lockout-after-failed-attempts, and reset-flow enumeration resistance are tested per [09-SECURITY.md § Authentication Strategy](09-SECURITY.md#authentication-strategy) |
| Authorization | Every Role's access is tested both for what it *can* do and what it is explicitly denied, per [13-BUSINESS-RULES.md § Role vs Permission Matrix](13-BUSINESS-RULES.md#business-matrices); resource-instance authorization (a Merchant editing only their own Store) is tested explicitly, not assumed from Role alone |
| OWASP | Automated and manual tests cover every mitigation in [09-SECURITY.md § OWASP Top 10 Mitigations](09-SECURITY.md#owasp-top-10-mitigations) |
| Rate Limiting | Verified per endpoint sensitivity class, including the explicit exemption for `/v1/pos/sync` catch-up batches per [04-API.md § Rate Limiting](04-API.md#rate-limiting) |
| Session Security | Token rotation on privilege-relevant events, refresh-token single-use behavior, per [09-SECURITY.md § API Security](09-SECURITY.md#api-security) |
| Input Validation | Fuzzing and boundary-value tests against every schema-validated endpoint |

Security testing also follows [09-SECURITY.md § Security Testing Strategy](09-SECURITY.md#security-testing-strategy) directly (SAST, DAST, penetration testing, manual review, threat modeling reviews) — this document does not redefine that cadence, only confirms it is part of the same pipeline described in [CI/CD Testing Pipeline](#cicd-testing-pipeline).

## Performance Testing

| Type | Purpose |
|---|---|
| Load Testing | Confirms critical-path endpoints (Order creation, Stock reservation, POS recording, Payment confirmation) meet the tier in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes) under expected concurrent load for the current market stage |
| Stress Testing | Identifies the breaking point beyond expected load, so degradation is graceful (per [00-VISION.md § Guiding Principles — Reliable](00-VISION.md#guiding-principles)) rather than catastrophic |
| Spike Testing | Simulates sudden demand surges (e.g., a promotion-driven traffic spike) to confirm rate limiting and autoscaling behave correctly |
| Endurance Testing | Confirms no memory leak, connection exhaustion, or queue backlog growth over a sustained run — particularly relevant to the BullMQ/Redis job pipeline per [02-ARCHITECTURE.md § Event-Driven Architecture](02-ARCHITECTURE.md#event-driven-architecture) |
| Benchmarking | Tracks critical-path latency over time so a regression is caught before release, not discovered in Production |

**Success Criteria:** critical-path P95 latency stays within the budget set for the current [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy) stage; no test run produces silent data loss under load.

---

## Offline-First Testing

```mermaid
flowchart TD
    A[Simulate connectivity loss] --> B[Record queued POS sales locally]
    B --> C[Simulate extended outage\nlarge queued batch]
    C --> D[Restore connectivity]
    D --> E[Verify Synchronization applies\nin original local sequence]
    E --> F{Stock conflict\ndetected?}
    F -->|Yes| G[Verify conflict is surfaced\nto Merchant, never silently resolved]
    F -->|No| H[Verify final Stock/Order state\nreconciles exactly]
    G --> I[Verify recovery: no sale is lost,\nno duplicate applied]
    H --> I
```

- **Synchronization:** tested against [13-BUSINESS-RULES.md § POS-002](13-BUSINESS-RULES.md#pos) — queued sales must apply in original local sequence.
- **Conflict Resolution:** a deliberately induced oversell scenario (two offline devices selling the last unit) must always surface to the Merchant, never auto-resolve silently, per [13-BUSINESS-RULES.md § Edge Cases — Offline POS During Internet Outage](13-BUSINESS-RULES.md#edge-cases).
- **Recovery:** simulated mid-synchronization failure must resume from the last successfully applied item, never reprocessing or dropping a sale, per [02-ARCHITECTURE.md § Offline-First Strategy](02-ARCHITECTURE.md#offline-first-strategy).
- **Queue Processing:** BullMQ job durability is tested against a simulated Redis restart, verifying the reconciliation check described in [03-DATABASE.md § Backup Strategy — Redis/BullMQ Durability](03-DATABASE.md#backup-strategy) actually recovers accepted-but-unprocessed jobs.

**Success Criteria:** zero lost sales across every simulated outage scenario; every conflict is surfaced, never silently dropped or auto-resolved.

---

## Marketplace Testing

Covers Store/Product discoverability rules (STORE-001, PROD-001/002), Hyperlocal Zone matching (per [13-BUSINESS-RULES.md § CUST-005](13-BUSINESS-RULES.md#customer-management) and [03-DATABASE.md § Market / Region, Zone](03-DATABASE.md#full-domain-model-documentation)), Cart-to-Order conversion at Checkout, and Coupon/Promotion application per the ORD-008 precedence rule.

## Merchant Dashboard Testing

Covers Merchant onboarding through Approval (MERCH-001), Store setup (STORE-001–005), Product/Inventory management, Order fulfillment views against the [Order Status Matrix](13-BUSINESS-RULES.md#business-matrices), and Analytics/Reports data accuracy per [13-BUSINESS-RULES.md § Reports](13-BUSINESS-RULES.md#reports).

## POS Testing

| Scenario | Verification |
|---|---|
| Online sale | Sale recorded, Stock reserved and converted to Sold, Receipt generated per POS-003 |
| Offline sale | Sale recorded locally, valid at time of sale regardless of connectivity, per POS-001 |
| Extended offline queue | Large batch reconciles correctly on reconnect — see [Offline-First Testing](#offline-first-testing) |
| Return/Refund | POS-004/POS-005 return and refund flows tested against the Merchant's stated policy default |

## Payment Testing

| Aspect | Standard |
|---|---|
| PayMongo | Tested as the single gateway integration point, per the EDR-002 resolution in [02-ARCHITECTURE.md § Integration Architecture](02-ARCHITECTURE.md#integration-architecture) — one integration test suite, not three parallel ones |
| GCash | Tested as a payment method routed through PayMongo, per PAY-002 |
| Maya | Tested as a payment method routed through PayMongo, per PAY-003 |
| Refunds | Every branch of [13-BUSINESS-RULES.md § When Can Refund Be Issued?](13-BUSINESS-RULES.md#decision-tables) is tested, including the Merchant-Suspended-With-Open-Orders edge case |
| Webhooks | Signature verification failure is explicitly tested (must reject), and idempotent replay of the same webhook payload is tested (must not double-apply), per [09-SECURITY.md § Payment Security](09-SECURITY.md#payment-security) |

**Success Criteria:** no test run ever produces a Payment amount that doesn't exactly match its Order total; a double-payment scenario always results in automatic refund of the excess, per [13-BUSINESS-RULES.md § Edge Cases — Double Payment](13-BUSINESS-RULES.md#edge-cases).

## Delivery Testing

Covers Delivery Assignment (DEL-001) including the no-Rider-accepts timeout path, Delivery Tracking status accuracy, Delivery Completion confirmation (DEL-003), and Delivery Failure/Redelivery exhaustion routing to Cancellation/Refund (DEL-004/005).

---

## Database Testing

- **Migrations:** every migration is tested for forward application on a copy of representative data, and for reversibility or an explicitly documented one-way justification, per [03-DATABASE.md § Migration Strategy](03-DATABASE.md#migration-strategy).
- **Transactions:** multi-table writes that must satisfy an invariant (Stock reservation + Order creation) are tested for atomicity — a simulated mid-transaction failure must leave no partial state.
- **Integrity:** [03-DATABASE.md § Data Integrity Rules](03-DATABASE.md#data-integrity-rules) (Order totals, Payment amounts, Stock reconciliation) are tested continuously, not just at release time.
- **Indexes:** query plans for critical-path queries are verified against [03-DATABASE.md § Indexing Strategy](03-DATABASE.md#indexing-strategy) to catch an accidental full-table scan before it reaches Production.

## Observability Validation

Before a feature touching a critical path is considered Done (per [05-CLAUDE.md § Observability Standards](05-CLAUDE.md#observability-standards)), its logging, monitoring, and tracing are verified, not just its business logic:

- **Logging:** structured log output is checked for correlation ID propagation and absence of sensitive data, per [09-SECURITY.md § Logging & Monitoring](09-SECURITY.md#logging--monitoring).
- **Monitoring:** a new critical-path operation is confirmed to emit a metric to Prometheus/Grafana per [02-ARCHITECTURE.md § Monitoring](02-ARCHITECTURE.md#monitoring) before merge, not added retroactively.
- **Tracing:** a request spanning multiple Bounded Contexts (e.g., an Order touching Inventory, Payments, and Delivery) is verified to be traceable end-to-end via its correlation ID.
- **Metrics:** dashboards are checked to actually reflect a newly introduced state or event, not just assumed to.

---

## CI/CD Testing Pipeline

```mermaid
flowchart LR
    Commit --> Lint[Lint & Format]
    Lint --> TypeCheck[Type Safety Check]
    TypeCheck --> Unit[Unit Tests]
    Unit --> Integration[Integration Tests]
    Integration --> Contract[Contract Tests]
    Contract --> SecurityScan[Security Scans\nSAST, Dependency, Secret]
    SecurityScan --> Build[Build]
    Build --> E2E[E2E Tests - Staging]
    E2E --> Deploy{Deploy Decision}
    Deploy -->|Pass| Release[Release]
    Deploy -->|Fail| Block[Blocked - Fix Required]
```

Every stage runs automatically on every commit via GitHub Actions, per [02-ARCHITECTURE.md § Deployment Architecture](02-ARCHITECTURE.md#deployment-architecture); a failure at any stage blocks merge or deployment — there is no manual override that skips a stage without an explicit, logged exception decision.

## Test Data Management

Test data is synthetic and representative of real Philippine MSME usage patterns (per [01-PRODUCT.md § User Personas](01-PRODUCT.md#user-personas)) — never real Customer or Merchant data, per [09-SECURITY.md § Compliance Considerations](09-SECURITY.md#compliance-considerations) and the Philippine Data Privacy Act. Seed data covers every state in every [13-BUSINESS-RULES.md § State Machines](13-BUSINESS-RULES.md#state-machines) entity so tests can exercise edge states directly rather than only reachable-by-happy-path states.

## Test Environment Strategy

| Environment | Purpose |
|---|---|
| Development | Local, Docker-based, mirrors Production services (PostgreSQL, Redis) for parity, per [02-ARCHITECTURE.md § Deployment Architecture](02-ARCHITECTURE.md#deployment-architecture) |
| Testing | Ephemeral, CI-provisioned environment for Unit/Integration/Contract test runs on every commit |
| Staging | Production-like environment for E2E, Performance, and pre-release Security testing |
| Production | Live environment; validated only through [Production Validation Checklist](#production-validation-checklist) methods, never through destructive test execution |

---

## Bug Classification

| Severity | Definition | Example |
|---|---|---|
| Critical | Data loss, financial miscalculation, or a Non-Negotiable violation | A lost POS sale; an incorrect Payment amount; Offline POS silently dropping a sale |
| High | A core workflow is blocked or a security control fails | Order cannot be cancelled within its valid window; Authorization check bypassed |
| Medium | A non-core workflow is degraded but has a workaround | Analytics chart renders incorrect but non-financial data |
| Low | Cosmetic or minor usability issue with no functional impact | A [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md) spacing token misapplied |

Critical and High severity bugs block release; Medium/Low are triaged against the current milestone per [05-CLAUDE.md § Task Planning Framework](05-CLAUDE.md#task-planning-framework).

---

## Release Readiness Checklist

- [ ] All [Quality Gates](#quality-gates) pass
- [ ] No open Critical or High severity bugs per [Bug Classification](#bug-classification)
- [ ] [Regression Testing Checklist](#regression-testing-checklist) complete
- [ ] Rollback path confirmed per [03-DATABASE.md § Migration Strategy](03-DATABASE.md#migration-strategy) if schema changed
- [ ] Security scans clean per [09-SECURITY.md § Vulnerability Management](09-SECURITY.md#vulnerability-management)

## Smoke Testing Checklist

- [ ] Customer can register, discover a Store, place and pay for an Order
- [ ] Merchant can log in, view Orders, and record a POS sale (online and offline)
- [ ] Rider can view and accept a Delivery
- [ ] Administrator can view Platform Reports and Audit Logs
- [ ] All critical-path endpoints respond within their performance budget

## Regression Testing Checklist

- [ ] Every previously-fixed Critical/High bug has an automated test preventing recurrence
- [ ] Full [Order Lifecycle](13-BUSINESS-RULES.md#state-machines) state coverage re-run
- [ ] Full [Payment Lifecycle](13-BUSINESS-RULES.md#state-machines) state coverage re-run
- [ ] Offline POS Synchronization scenario suite re-run
- [ ] RBAC allow/deny matrix re-run in full

## Production Validation Checklist

- [ ] Post-deploy smoke test passes in Production
- [ ] Monitoring dashboards show expected baseline metrics within the first hour
- [ ] No new error-rate spike in Sentry/Loki correlated with the deployment
- [ ] A synthetic, non-financial-impact transaction confirms the critical path end-to-end without using real Merchant/Customer data

---

## Quality Gates

| Gate | Standard |
|---|---|
| Lint | Zero lint errors, per [14-CODING-STANDARDS.md § Quality Gates](14-CODING-STANDARDS.md#quality-gates) |
| Formatting | Automated, no manual formatting debate |
| Type Safety | TypeScript strict mode, zero errors |
| Security | No unresolved Critical/High finding from SAST/dependency/secret/container scans, per [09-SECURITY.md § Vulnerability Management](09-SECURITY.md#vulnerability-management) |
| Coverage | Every Rule ID has at least one passing test for Normal Flow and Exception Flow — reviewed qualitatively, not chased as a raw percentage |
| Performance | Critical-path P95 latency within budget per [Performance Testing](#performance-testing) |
| Accessibility | Zero automated WCAG 2.2 AA violations |
| Documentation | [14-CODING-STANDARDS.md § Documentation Standards](14-CODING-STANDARDS.md#documentation-standards) satisfied |

## Definition of Ready

A task is test-Ready when:
- [ ] Its governing Rule ID(s) and their Exception Flows/Edge Cases are identified
- [ ] The appropriate [Testing Pyramid](#testing-pyramid) level(s) for the change are identified
- [ ] Test data needs are identified per [Test Data Management](#test-data-management)

## Definition of Done

A task is test-Done when:
- [ ] Every applicable [Quality Gate](#quality-gates) passes
- [ ] Every Rule ID touched has Normal Flow and Exception Flow test coverage
- [ ] Relevant [Decision Tables](13-BUSINESS-RULES.md#decision-tables) and [Edge Cases](13-BUSINESS-RULES.md#edge-cases) are covered
- [ ] [Observability Validation](#observability-validation) is confirmed for critical-path changes
- [ ] No new Critical/High bug is open against the change

## Testing Metrics

| Metric | What It Tracks |
|---|---|
| Coverage | Rule-ID coverage (qualitative) and line/branch coverage (quantitative, secondary) |
| Defect Escape Rate | Bugs found in Production per release, versus caught pre-release — the primary signal of test-suite effectiveness |
| MTTR (Mean Time to Recovery) | How quickly a Production incident is detected and resolved, per [09-SECURITY.md § Incident Response](09-SECURITY.md#incident-response) |
| MTBF (Mean Time Between Failures) | Platform stability trend over time, especially for critical-path services |
| Build Success Rate | Percentage of CI runs that pass without manual intervention |
| Release Success Rate | Percentage of releases that do not require a rollback or hotfix within 48 hours |

---

## Continuous Improvement

This Testing Strategy evolves the same way every other approved eBalangay document does: additively, and only through the same reasoning discipline that produced it. Every Production defect that escapes to Production is treated as a gap in this document, not just in the code — per [Testing Metrics § Defect Escape Rate](#testing-metrics), each escape triggers a review of which layer in the [Testing Pyramid](#testing-pyramid) should have caught it, and that layer's standard is strengthened here. As eBalangay scales through [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy), Performance and Load Testing thresholds are revisited at each stage rather than fixed once at launch. This document, [05-CLAUDE.md](05-CLAUDE.md), and [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) are a deliberately paired set — a new testing rule belongs here; how Claude applies it during a coding session belongs in [05-CLAUDE.md](05-CLAUDE.md); the code-level standard it verifies belongs in [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) — the same discipline that keeps those two documents from duplicating each other applies to this one as well.
