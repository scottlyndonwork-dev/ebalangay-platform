# 09-SECURITY.md

**eBalangay — Security Architecture & Standards**

> This is the permanent security blueprint for eBalangay. It is subordinate to [00-VISION.md](00-VISION.md) and [01-PRODUCT.md](01-PRODUCT.md) for *why* security matters here, consistent with [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) and [15-GLOSSARY.md](15-GLOSSARY.md) for *what* is being protected, and an extension of [02-ARCHITECTURE.md](02-ARCHITECTURE.md), [03-DATABASE.md](03-DATABASE.md), and [04-API.md](04-API.md) for *where* controls apply. [05-CLAUDE.md](05-CLAUDE.md)'s Security Checklist defers to this document as the operative standard. Every engineer, DevOps engineer, AI coding agent, and QA engineer must follow this document before touching anything security-relevant.
>
> This document contains **no implementation code, no configuration files, and no manually-drafted policy text** — only the architecture, standards, and rationale that implementation and policy must satisfy.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Security Philosophy](#security-philosophy)
3. [Security Principles](#security-principles)
4. [Threat Model](#threat-model)
5. [Security Objectives](#security-objectives)
6. [Authentication Strategy](#authentication-strategy)
7. [Authorization Strategy](#authorization-strategy)
8. [Identity Management](#identity-management)
9. [API Security](#api-security)
10. [Input Validation](#input-validation)
11. [OWASP Top 10 Mitigations](#owasp-top-10-mitigations)
12. [Secrets Management](#secrets-management)
13. [Encryption Strategy](#encryption-strategy)
14. [File Upload Security](#file-upload-security)
15. [Payment Security](#payment-security)
16. [Offline POS Security](#offline-pos-security)
17. [Mobile Security](#mobile-security)
18. [Database Security](#database-security)
19. [Infrastructure Security](#infrastructure-security)
20. [Logging & Monitoring](#logging--monitoring)
21. [Incident Response](#incident-response)
22. [Vulnerability Management](#vulnerability-management)
23. [Security Testing Strategy](#security-testing-strategy)
24. [Compliance Considerations](#compliance-considerations)
25. [Business Continuity](#business-continuity)
26. [Security Checklists](#security-checklists)
27. [Future Security Roadmap](#future-security-roadmap)

---

## Executive Summary

eBalangay handles the money, identity, and livelihood data of Philippine MSMEs — the exact population [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) states must never have their trust spent for convenience or speed. This document translates that commitment into a concrete security architecture: a Zero Trust, least-privilege, defense-in-depth posture applied consistently across the Modular Monolith described in [02-ARCHITECTURE.md](02-ARCHITECTURE.md), the schema-per-Bounded-Context data layer in [03-DATABASE.md](03-DATABASE.md), and the versioned API contract in [04-API.md](04-API.md). It also closes the security-relevant gaps the Engineering Design Review identified — the single-gateway Payments topology (EDR-002), Market/Region-scoped authorization (EDR-003), and Redis/queue durability (EDR-007) — with explicit security controls, not just architectural notes.

## Security Philosophy

Security is a Non-Negotiable, not a phase. [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) states eBalangay "will never treat merchant or customer data and money with anything less than the highest standard of security and integrity" — this document exists to make that operational rather than aspirational. Security controls here are sized to a real threat model for a regional MSME platform, not copied wholesale from a large enterprise's compliance checklist; over-engineered security that a small team cannot operate correctly is itself a security risk.

## Security Principles

| Principle | Application at eBalangay |
|---|---|
| Zero Trust | No request is trusted by network origin alone; every request is authenticated and authorized at the API boundary regardless of whether it originates from the Consumer app, Merchant Dashboard, POS client, or an internal service call |
| Least Privilege | Every Role (per [13-BUSINESS-RULES.md § RBAC](13-BUSINESS-RULES.md#roles-permissions--rbac)) and every service account/database credential (per [03-DATABASE.md § Security Considerations](03-DATABASE.md#security-considerations)) is granted the minimum access its function requires — never broadened for convenience |
| Defense in Depth | Controls are layered: input validation at the API boundary, authorization at the Application Service, data-level constraints at the database, and encryption at rest and in transit — no single control is treated as sufficient on its own |
| Secure by Default | New endpoints, roles, and modules start with no access and are opened up explicitly and narrowly — access is never default-open and later restricted |
| Privacy by Design | Personal data (Customer contact details, Merchant identity documents) is collected only where a rule in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) requires it, and is scoped, encrypted, and retained per [03-DATABASE.md § Data Retention Policy](03-DATABASE.md#data-retention-policy) |
| Fail Secure | On ambiguity or failure (a validation error, an unreachable Authorization check, a provider timeout), the system denies the action rather than proceeding permissively — consistent with [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md)'s pattern of never fulfilling an unconfirmed Payment (PAY-001) |

---

## Threat Model

### Assets

| Asset | Why It Matters |
|---|---|
| Customer/Merchant identity and contact data | Trust and legal exposure per [13-BUSINESS-RULES.md § Customer/Merchant Management](13-BUSINESS-RULES.md#customer-management) |
| Payment and financial records | Direct financial harm if compromised; the single most audit-sensitive data in the system per [03-DATABASE.md § Data Integrity Rules](03-DATABASE.md#data-integrity-rules) |
| Inventory and Order state | Business continuity for Merchants; corruption here directly harms livelihoods per [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) |
| Merchant verification/business documents | Identity fraud risk if leaked; trust-critical for MERCH-001 Approval |
| Session tokens and credentials | Account takeover risk across every actor type |
| Audit Logs | Must remain trustworthy for dispute resolution (PLAT-005) — tampering here undermines every other control |
| Platform availability (Orders, POS) | Direct livelihood impact — downtime is treated as an existential failure per [00-VISION.md § Guiding Principles](00-VISION.md#guiding-principles) |

### Attackers

| Attacker Profile | Motivation |
|---|---|
| Opportunistic fraudster (external) | Payment fraud, fake Order/refund abuse, account takeover |
| Malicious or compromised Merchant/Customer account | Abuse of legitimate access (fraudulent Coupons, fake Reviews, Order manipulation) |
| Competing platform or bad-faith actor | Data scraping, undermining trust, targeted disruption in a launch market |
| Insider (Administrator/Super Administrator credential compromise) | Highest-privilege risk given RBAC-004's platform-wide authority |
| Automated bot traffic | Credential stuffing, scraping, abuse of public endpoints |
| Opportunistic attacker exploiting a third-party dependency | Supply-chain risk via npm/library vulnerabilities |

### Threats (STRIDE-mapped)

| Category | Example Threat at eBalangay |
|---|---|
| Spoofing | Forged Rider/Merchant identity to intercept Deliveries or Payments |
| Tampering | Altering Order totals, Inventory counts, or Payment confirmation state in transit or at rest |
| Repudiation | A Merchant or Administrator denying an action with no Audit Log to contradict them |
| Information Disclosure | Leaking Customer addresses, Merchant business documents, or Payment details |
| Denial of Service | Overwhelming Order/POS endpoints during peak hours, disrupting live sales |
| Elevation of Privilege | A Store Employee or Customer account gaining Merchant/Administrator-level access |

### Attack Surfaces

- Public API endpoints (`04-API.md § Module APIs`), especially unauthenticated ones (registration, login).
- Webhook endpoints receiving payment provider callbacks (see [Payment Security](#payment-security)).
- File upload endpoints (Product images, receipts).
- The Offline POS synchronization path, which by design accepts client-originated, time-displaced data.
- Third-party dependencies (npm packages, Docker base images) across the Modular Monolith.
- Administrator/Super Administrator accounts, given their outsized authority per RBAC-003/004.

### Trust Boundaries

```mermaid
flowchart TB
    subgraph Untrusted["Untrusted Zone"]
        ConsumerClient[Consumer App]
        MerchantClient[Merchant Dashboard]
        POSClient[POS / Offline POS Client]
        AdminClient[Admin Console]
        PublicInternet[Public Internet Traffic]
    end

    subgraph Boundary1["Trust Boundary 1: API Gateway"]
        API[API Layer\nAuthentication + Authorization + Validation]
    end

    subgraph Trusted["Trusted Application Zone"]
        Modules[Domain Modules\nBounded Contexts]
    end

    subgraph Boundary2["Trust Boundary 2: Data Layer"]
        DB[(PostgreSQL)]
        Cache[(Redis)]
        Storage[(Cloudflare R2)]
    end

    subgraph External["External Trust Boundary"]
        PayMongo[PayMongo Gateway]
        Firebase[Firebase]
        Maps[Maps Provider]
    end

    ConsumerClient --> API
    MerchantClient --> API
    POSClient --> API
    AdminClient --> API
    PublicInternet -.->|Webhooks, signature-verified| API

    API --> Modules
    Modules --> DB
    Modules --> Cache
    Modules --> Storage
    Modules -->|Outbound, credentialed| PayMongo
    Modules -->|Outbound, credentialed| Firebase
    Modules -->|Outbound, credentialed| Maps
```

> **Callout:** Every arrow crossing a trust boundary above is authenticated, authorized, and/or signature-verified — no boundary is crossed on implicit trust, consistent with [Zero Trust](#security-principles).

---

## Security Objectives

| Objective | Standard |
|---|---|
| Confidentiality | Personal, financial, and business-verification data is accessible only to the actors and systems authorized under [13-BUSINESS-RULES.md § RBAC](13-BUSINESS-RULES.md#roles-permissions--rbac) |
| Integrity | Order, Payment, and Inventory state cannot be altered except through a documented rule and a logged, attributable action |
| Availability | Core selling paths (POS, Orders) degrade gracefully rather than failing outright, per [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes) |
| Accountability | Every consequential action is attributable to a specific actor via [13-BUSINESS-RULES.md § Audit Logs (PLAT-005)](13-BUSINESS-RULES.md#platform-rules) |
| Auditability | Audit Logs are immutable and queryable by Super Administrators, per [03-DATABASE.md § Audit Logging Strategy](03-DATABASE.md#audit-logging-strategy) |
| Privacy | Personal data collection and retention is minimized to what [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) actually requires, per [Compliance Considerations](#compliance-considerations) |

---

## Authentication Strategy

- **Identity provider:** Better Auth serves as the authentication layer for all actor types (Customer, Merchant, Store Employee, Rider, Warehouse Staff, Supplier, Administrator, Super Administrator), consistent with [02-ARCHITECTURE.md § Authentication Architecture](02-ARCHITECTURE.md#authentication-architecture)'s "one common Identity module" decision.
- **Session Management:** sessions are short-lived and tied to a specific actor and device context; session validity is checked on every request rather than cached client-side as a trust assumption.
- **Password Policy:** minimum length and complexity requirements are enforced at registration and password change, calibrated to be usable by the full range of technical literacy in [01-PRODUCT.md § User Personas](01-PRODUCT.md#user-personas) without weakening resistance to guessing attacks.
- **Password Hashing:** passwords are never stored or logged in plaintext; a modern, purpose-built password hashing algorithm (memory-hard, adaptive cost) is used exclusively — reversible encryption is never used for passwords.
- **Email Verification:** required before full Customer/Merchant privileges activate, per [13-BUSINESS-RULES.md § CUST-003](13-BUSINESS-RULES.md#customer-management).
- **Password Reset:** reset flows use single-use, short-lived tokens; a reset never reveals whether a given contact method has an associated account (to prevent account enumeration).
- **Magic Links (Future):** reserved as a lower-friction authentication option for low-technical-literacy Customers/Merchants; not required for MVP.
- **Multi-Factor Authentication (Future):** reserved for Administrator and Super Administrator accounts first, given their outsized RBAC authority, before broader rollout — see [Future Security Roadmap](#future-security-roadmap).

### Architecture Decision: Deferring MFA for Customers/Merchants at MVP, Not for Administrators

| Aspect | Detail |
|---|---|
| WHY | MFA adds friction that risks excluding the low-technical-literacy Micro Business owner [01-PRODUCT.md](01-PRODUCT.md) explicitly centers, but Administrator/Super Administrator compromise has platform-wide blast radius |
| Threats Addressed | Account takeover, insider-credential compromise |
| Benefits | Protects the highest-privilege accounts immediately without imposing friction on the population [00-VISION.md](00-VISION.md) prioritizes serving |
| Trade-offs | Customer/Merchant accounts remain single-factor at MVP, accepting some account-takeover risk in exchange for accessibility |
| Future Evolution | MFA is extended to Merchants (given payment/payout exposure) as soon as it can be offered without contradicting [00-VISION.md § Non-Negotiables — Affordable/Accessible](00-VISION.md#non-negotiables) |

## Authorization Strategy

- **RBAC** is the sole authorization model, matching [13-BUSINESS-RULES.md § Roles, Permissions & RBAC](13-BUSINESS-RULES.md#roles-permissions--rbac) exactly — no parallel or ad hoc permission scheme is permitted anywhere in the codebase.
- **Permission Hierarchy:** Super Administrator > Administrator (scoped to an assigned Market/Region, per [03-DATABASE.md § Market / Region](03-DATABASE.md#full-domain-model-documentation) and [EDR-003](EDR-REPORT.md)) > Merchant (scoped to own Stores) > Store Employee (scoped subset) > Rider / Warehouse Staff / Supplier (scoped to own operational role) > Customer (scoped to own account).
- **Role Inheritance:** a higher Role's permissions are a strict superset within its scope — an Administrator can do everything a Merchant can within Stores in their assigned Market/Region for support purposes, but never outside that scope without a Super Administrator grant (RBAC-003).
- **Least Privilege:** every new endpoint or feature is authorized narrowly first; broadening access requires an explicit, reviewed decision, never a default.

> **Callout — Resource-Instance Authorization:** RBAC alone is insufficient. Every authorization check validates both the Role *and* the specific resource instance (e.g., a Merchant may edit only their own Store, not any Store) — this is enforced at the Application Service layer per [04-API.md § API Security](04-API.md#api-security), never left to the frontend.

## Identity Management

| Actor | Identity Considerations |
|---|---|
| Users (Customers) | Verified contact method required before ordering (CUST-001/CUST-003); lightweight verification to preserve accessibility |
| Merchants | Business identity verified before Approval (MERCH-001); business documents handled as sensitive data (see [Encryption Strategy](#encryption-strategy)) |
| Employees (Store Employees) | Identity scoped under a single Merchant/Store; access revoked immediately upon removal by the Merchant |
| Riders | Identity verified before Delivery assignment eligibility; Rider location/movement data is scoped only to active Deliveries |
| Administrators | Identity scoped to an assigned Market/Region; access changes require Super Administrator action, logged per PLAT-005 |
| Super Administrators | Highest-privilege identity; access is provisioned narrowly (founder/executive assignment per RBAC-004) and reviewed most frequently |

---

## API Security

- **JWT:** used as the bearer token format for authenticated requests, issued by the Identity module per [02-ARCHITECTURE.md § Authentication Architecture](02-ARCHITECTURE.md#authentication-architecture); tokens carry actor identity and Role, never sensitive personal data.
- **Refresh Tokens:** long-lived refresh tokens are stored securely (never in client-side scriptable storage) and are single-use-rotating — each refresh invalidates the previous refresh token.
- **Session Rotation:** a new session/token is issued on privilege-relevant events (password change, Role change) to invalidate any potentially compromised prior session.
- **Rate Limiting:** applied per [04-API.md § Rate Limiting](04-API.md#rate-limiting), with the explicit exemption for `/v1/pos/sync` catch-up batches already established there — rate limiting is a security control (abuse/DoS prevention) as much as a stability one, and must never be relaxed in a way that reopens brute-force risk on Authentication endpoints specifically.
- **Idempotency:** required on Order creation, Payment confirmation, and POS sync per [04-API.md § Idempotency Strategy](04-API.md#idempotency-strategy) — this is a security control as well as a reliability one, preventing duplicate-charge or duplicate-order exploitation of retried requests.
- **Request Signing (Future):** reserved for partner/third-party API access once introduced per [04-API.md § Future API Evolution](04-API.md#future-api-evolution); not required for first-party clients at MVP.

## Input Validation

- **Server-side Validation:** authoritative validation always happens server-side at the API boundary, per [04-API.md § Request Standards](04-API.md#request-standards) — client-side validation is a UX convenience only, never a security control.
- **Schema Validation:** every request body is validated against a defined schema before reaching any Application Service, rejecting unexpected fields rather than silently ignoring them.
- **Sanitization:** user-supplied text (Product descriptions, Store names, Campaign messages) is sanitized before storage and before rendering, to prevent stored injection.
- **Output Encoding:** all user-supplied content is output-encoded appropriately for its rendering context (HTML, JSON) at render time, never trusted as pre-sanitized.

---

## OWASP Top 10 Mitigations

| Risk | Mitigation at eBalangay |
|---|---|
| Injection | Parameterized queries/ORM usage exclusively (Prisma); no raw string-concatenated queries; strict schema validation at every boundary |
| Broken Authentication | Better Auth-managed sessions, adaptive password hashing, rate-limited login attempts, no plaintext credential storage or logging |
| Sensitive Data Exposure | Encryption at rest and in transit (see [Encryption Strategy](#encryption-strategy)); least-privilege database access; no sensitive fields in logs |
| SSRF | Outbound requests to external services (Maps, PayMongo, Firebase) are restricted to an explicit allowlist of provider domains; no user-supplied URL is ever fetched server-side |
| XSS | Output encoding at render time; Content Security Policy applied to all frontend surfaces; no unsanitized user content rendered as raw HTML |
| CSRF | State-changing requests require a valid Authentication token, not cookie-based ambient authority alone; same-site cookie attributes applied where cookies are used |
| Insecure Deserialization | Only structured, schema-validated JSON is deserialized; no dynamic/arbitrary object deserialization from user input |
| Security Misconfiguration | Environments (Development/Staging/Production) have distinct, minimal-privilege configurations per [02-ARCHITECTURE.md § Deployment Architecture](02-ARCHITECTURE.md#deployment-architecture); no debug/verbose error output in Production |
| Broken Access Control | RBAC enforced per-resource-instance at every Application Service boundary (see [Authorization Strategy](#authorization-strategy)); denial is the default |
| Logging Failures | Structured logging with correlation IDs per [02-ARCHITECTURE.md § Logging](02-ARCHITECTURE.md#logging); security-relevant events (auth failures, permission denials) are always logged, never silently dropped |

---

## Secrets Management

- **Environment Variables:** all credentials (database, Redis, provider API keys) are injected via environment configuration, never committed to source control, consistent with [05-CLAUDE.md § Claude's Responsibilities](05-CLAUDE.md#claudes-responsibilities)'s explicit prohibition on committing secrets.
- **API Keys:** provider keys (PayMongo, Firebase, Cloudflare R2, Maps) are scoped to least privilege per provider (e.g., a storage key that can only write to the designated bucket) and are distinct per environment (Development/Staging/Production never share credentials).
- **Database Credentials:** each module's service account uses least-privilege database access scoped to its own schema per [03-DATABASE.md § Security Considerations](03-DATABASE.md#security-considerations).
- **Encryption Keys:** managed separately from application secrets, with restricted access even from most engineering roles.
- **Rotation Strategy:** all credentials and keys are rotated on a defined schedule and immediately upon suspected compromise or personnel change; rotation must never require an application code change (secrets are never hardcoded or embedded in build artifacts).

## Encryption Strategy

| Layer | Standard |
|---|---|
| Data at Rest | Sensitive fields (payment identifiers, verification/business documents, contact details) are encrypted at rest in PostgreSQL and Cloudflare R2 |
| Data in Transit | All client-server and server-provider communication uses TLS; no plaintext HTTP is permitted in any environment |
| Password Hashing | Adaptive, memory-hard hashing exclusively (never reversible encryption) per [Authentication Strategy](#authentication-strategy) |
| Key Management | Encryption keys are managed independently of application secrets and rotated per [Secrets Management](#secrets-management) |
| Backup Encryption | Database and object storage backups are encrypted at rest with the same rigor as primary storage — a backup is not a lower-security copy of the data |

---

## File Upload Security

- **Image Validation:** uploaded files are validated against expected image formats and reasonable size limits before acceptance, per [04-API.md § File Upload Standards](04-API.md#file-upload-standards).
- **Malware Scanning:** uploaded files are scanned before being made available for retrieval, given the platform accepts uploads from a large, only lightly-vetted Merchant population.
- **File Size Limits:** enforced server-side, not just client-side, to prevent storage abuse and denial-of-service via oversized uploads.
- **Content-Type Validation:** the actual file content is validated against its declared type (not just the file extension or client-supplied MIME type), to prevent disguised executable uploads.
- **Storage Isolation:** uploaded files are stored in Cloudflare R2 with no execution capability and are served through a CDN-backed URL, never proxied through application code in a way that could execute untrusted content.

## Payment Security

- **PayMongo:** the single payment gateway integration, per [02-ARCHITECTURE.md § Integration Architecture](02-ARCHITECTURE.md#integration-architecture) and the EDR-002 resolution — this concentrates payment security review, monitoring, and incident response onto one integration surface instead of three.
- **GCash / Maya:** processed as payment methods **through** PayMongo, not as independent direct integrations — no application code holds direct GCash/Maya credentials or calls their APIs directly.
- **Webhook Validation:** every PayMongo webhook is signature-verified before processing; an unverified or invalid-signature payload is rejected and logged as a security event, never processed provisionally.
- **PCI Considerations:** eBalangay does not directly handle, store, or transmit raw card data — all payment method handling is delegated to PayMongo/GCash/Maya's own compliant flows. This meaningfully reduces eBalangay's PCI DSS scope; full PCI DSS certification is a [Future Security Roadmap](#future-security-roadmap) item if/when direct card handling is ever introduced (currently out of scope per [01-PRODUCT.md § Out of Scope](01-PRODUCT.md#out-of-scope)).

### Architecture Decision: Single-Gateway Payment Integration (PayMongo)

| Aspect | Detail |
|---|---|
| WHY | Concentrating all payment method processing behind one gateway (resolved by EDR-002) minimizes the number of credential sets, webhook signature schemes, and failure modes eBalangay must secure and monitor |
| Threats Addressed | Credential sprawl, inconsistent webhook validation across multiple integrations, expanded attack surface from three parallel provider relationships |
| Benefits | One security review, one monitoring dashboard, one incident-response runbook for payment failures |
| Trade-offs | A PayMongo outage affects both GCash and Maya payment methods simultaneously, rather than one provider failing independently |
| Future Evolution | If a second gateway is ever added (e.g., for redundancy), it is added as a second, equally isolated provider adapter behind the same provider-agnostic internal interface — never as a direct GCash/Maya integration bypassing the gateway pattern |

## Offline POS Security

- **Local Encryption:** sale data queued locally on a Merchant's POS device (per [02-ARCHITECTURE.md § Offline-First Strategy](02-ARCHITECTURE.md#offline-first-strategy)) is encrypted at rest on-device, since the device itself is outside eBalangay's direct physical control.
- **Conflict Detection:** synchronization conflicts (e.g., oversold stock across two offline devices) are detected and surfaced to the Merchant per [13-BUSINESS-RULES.md § POS-002](13-BUSINESS-RULES.md#pos) — never silently auto-resolved in a way that could mask tampering or error.
- **Sync Integrity:** each queued offline sale carries a verifiable local timestamp and device identity so the central system can detect out-of-sequence or implausible batches during Synchronization.
- **Tamper Detection:** the synchronization process validates that reconciled totals match expected Inventory/Payment invariants (per [03-DATABASE.md § Data Integrity Rules](03-DATABASE.md#data-integrity-rules)); a batch that fails this check is flagged for Merchant/Administrator review rather than applied blindly.

## Mobile Security

> **New in v2.0.** eBalangay's Mobile app (per [02-ARCHITECTURE.md § Mobile Architecture](02-ARCHITECTURE.md#mobile-architecture)) is authenticated, authorized, and encrypted to the same standard as Web — this section states the platform-specific mechanisms that satisfy that standard on a device outside eBalangay's direct physical control.

- **Mobile Authentication:** the Mobile app authenticates through the same Identity module and Better Auth-issued session as Web (per [Authentication Strategy](#authentication-strategy)) — there is no separate, weaker mobile authentication path.
- **Secure Token Storage:** session and refresh tokens are stored via Expo Secure Store (backed by the OS-level Keychain on iOS and Keystore on Android), never in plain application storage or JavaScript-accessible memory beyond the active session, consistent with [API Security § Refresh Tokens](#api-security).
- **Device Security:** the app checks for a rooted/jailbroken device state at startup and, where detected, degrades to a restricted mode for Payment-adjacent flows rather than blocking the app outright — balancing [Fail Secure](#security-principles) against the Accessibility Non-Negotiable of not locking out a legitimate Merchant over a false positive.
- **Offline Data Encryption (Mobile):** any Order, Delivery-status, or POS data queued locally on Mobile while offline (per [02-ARCHITECTURE.md § Offline Mobile Strategy](02-ARCHITECTURE.md#offline-mobile-strategy)) is encrypted at rest via the same on-device encryption approach as [Offline POS Security § Local Encryption](#offline-pos-security) — one offline-security standard, applied on every platform that queues data locally.
- **Push Notification Security:** push payloads never carry sensitive data (payment details, verification documents, full Order contents) in the notification body itself — a push notification prompts the user to open the app for detail, which then authenticates normally, per [13-BUSINESS-RULES.md § NOTIF-001](13-BUSINESS-RULES.md#notifications).
- **Biometric Authentication (Future):** reserved as a convenience layer on top of — never a replacement for — the underlying session/token model, gated the same way as broader [Future Security Roadmap](#future-security-roadmap) items: adopted once device support and real Merchant/Rider demand justify it, never speculatively.

### Architecture Decision: OS-Native Secure Storage over a Custom Encryption Scheme

| Aspect | Detail |
|---|---|
| WHY | Expo Secure Store delegates to each platform's own, independently-audited secure storage primitive (iOS Keychain, Android Keystore) rather than eBalangay inventing and maintaining its own mobile encryption scheme |
| Threats Addressed | Token theft from a compromised or lost device; malicious app-level storage inspection |
| Benefits | Lower implementation risk than a custom scheme; automatically benefits from OS-level security updates outside eBalangay's own release cycle |
| Trade-offs | Ties credential-storage security to the OS vendor's implementation; a device with a compromised/jailbroken OS reduces (but per [Device Security](#mobile-security) does not eliminate) this guarantee |
| Future Evolution | Directly compatible with [Future Security Roadmap § Passkeys](#future-security-roadmap) and hardware-key support, since both build on the same OS-native secure storage primitive |

## Database Security

- **Access Control:** each Bounded Context's service account is scoped to its own schema only, per [03-DATABASE.md § Schema Organization](03-DATABASE.md#schema-organization) — no module's credentials can read or write another module's tables directly.
- **Least Privilege:** administrative/superuser database access is restricted to a minimal set of operational roles, never used for routine application traffic.
- **Audit Logging:** every consequential data change is recorded in the immutable `audit` schema per [03-DATABASE.md § Audit Logging Strategy](03-DATABASE.md#audit-logging-strategy); Audit Logs themselves are access-restricted to Administrators/Super Administrators and can never be deleted, per PLAT-005.
- **Backup Security:** backups are encrypted (see [Encryption Strategy](#encryption-strategy)) and access to backup/restore operations is restricted and logged.

## Infrastructure Security

| Component | Security Standard |
|---|---|
| Docker | Images are built from minimal, regularly-updated base images; containers run with least-privilege (non-root where possible); images are scanned per [Vulnerability Management](#vulnerability-management) |
| Vercel | Frontend deployments use environment-scoped secrets and Vercel's platform-level access controls; preview deployments never expose Production secrets |
| DigitalOcean | Backend/service infrastructure is network-segmented, with firewall rules restricting access to only required ports/services; managed database access is restricted to application service accounts and operational personnel |
| Redis | Access-restricted to application service accounts only; persistence enabled per [03-DATABASE.md § Backup Strategy — Redis/BullMQ Durability](03-DATABASE.md#backup-strategy) so queued security-relevant work (e.g., Notification of a security event) is not silently lost |
| Cloudflare R2 | Bucket access scoped per least-privilege API key (see [Secrets Management](#secrets-management)); public access is restricted to explicitly intended public assets (e.g., Product images) only |

---

## Logging & Monitoring

- **Security Logs:** authentication attempts (success and failure), authorization denials, and webhook signature failures are logged distinctly from general application logs, feeding the Loki-based pipeline in [02-ARCHITECTURE.md § Logging](02-ARCHITECTURE.md#logging).
- **Audit Logs:** immutable and permanent, per [03-DATABASE.md § Audit Logging Strategy](03-DATABASE.md#audit-logging-strategy) — the authoritative record for dispute resolution and security investigation alike.
- **Alerting:** anomalous patterns (repeated authentication failures, unusual Administrator activity, webhook signature failures, rate-limit saturation) trigger alerts to the Prometheus/Grafana stack per [02-ARCHITECTURE.md § Monitoring](02-ARCHITECTURE.md#monitoring), routed to on-call/Administrator attention.
- **SIEM Readiness:** structured, correlation-ID-tagged logs and centralized aggregation (Loki) are designed to be forwardable to a SIEM platform as the security program matures — no current logging design change is required to support that future step.

## Incident Response

| Phase | Standard |
|---|---|
| Preparation | Documented runbooks exist for the highest-impact scenarios: payment provider compromise, Administrator account compromise, data breach, and platform-wide outage; roles and escalation paths are defined before an incident, not during one |
| Detection | Alerting per [Logging & Monitoring](#logging--monitoring) surfaces anomalies; any Platform Administrator or engineer can escalate a suspected incident immediately |
| Containment | Compromised credentials are revoked and rotated immediately (see [Secrets Management](#secrets-management)); affected accounts are suspended per [13-BUSINESS-RULES.md § PLAT-003](13-BUSINESS-RULES.md#platform-rules) pending investigation |
| Recovery | Systems are restored per [Business Continuity](#business-continuity); affected Merchants/Customers are notified consistent with [13-BUSINESS-RULES.md § Notifications](13-BUSINESS-RULES.md#notifications) and applicable legal notification requirements |
| Lessons Learned | Every incident produces a documented postmortem; if the incident reveals a gap in this document or in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), the gap is closed the same way the [Engineering Design Review](EDR-REPORT.md) closed prior gaps — as a formal document update, not a silent fix |

## Vulnerability Management

- **Dependency Scanning:** application dependencies (npm packages) are scanned continuously for known vulnerabilities; critical/high findings block release until remediated or explicitly risk-accepted.
- **Static Analysis (SAST):** source code is scanned for common vulnerability patterns as part of the CI pipeline described in [02-ARCHITECTURE.md § Deployment Architecture](02-ARCHITECTURE.md#deployment-architecture).
- **Secret Scanning:** the repository is continuously scanned for accidentally committed credentials; any detected secret is treated as compromised and rotated immediately, regardless of whether it was ever used.
- **Container Scanning:** Docker images are scanned for known vulnerabilities in base images and installed packages before deployment to Staging/Production.

## Security Testing Strategy

| Method | Application |
|---|---|
| SAST | Continuous, automated, part of CI — every merge |
| DAST | Periodic automated scanning of running Staging environments for common web vulnerabilities |
| Penetration Testing | Conducted before major Production milestones (initial Butuan launch, and before each geographic expansion stage per [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy)) and periodically thereafter |
| Manual Review | Security-sensitive changes (Authentication, Authorization, Payments, Offline POS sync) receive a dedicated manual security review in addition to standard code review |
| Threat Modeling Reviews | This document's [Threat Model](#threat-model) is revisited whenever a new Bounded Context, integration, or actor type is introduced |

## Compliance Considerations

- **Philippine Data Privacy Act (Republic Act 10173):** governs collection, processing, and retention of Customer/Merchant personal data; data minimization (per [Privacy by Design](#security-principles)), retention limits (per [03-DATABASE.md § Data Retention Policy](03-DATABASE.md#data-retention-policy)), and breach notification obligations are designed around this law as the primary compliance driver, consistent with [01-PRODUCT.md § Product Constraints — Legal](01-PRODUCT.md#product-constraints).
- **PCI DSS (Future):** not currently in scope because eBalangay never directly handles raw card data (see [Payment Security](#payment-security)); revisit if direct card handling is ever introduced.
- **OWASP ASVS:** used as a reference maturity framework for verifying security control completeness as the platform scales past MVP.
- **OWASP Top 10:** the baseline mitigation checklist for all web-facing application code, per [OWASP Top 10 Mitigations](#owasp-top-10-mitigations).

## Business Continuity

- **Disaster Recovery:** follows [02-ARCHITECTURE.md § Disaster Recovery](02-ARCHITECTURE.md#disaster-recovery) and [03-DATABASE.md § Disaster Recovery](03-DATABASE.md#disaster-recovery), prioritizing Payments and Orders, then Inventory, then Catalog/Merchant/Customer data, then Analytics/Reporting.
- **Backups:** encrypted and regularly tested for restore validity, per [Encryption Strategy](#encryption-strategy) and [03-DATABASE.md § Backup Strategy](03-DATABASE.md#backup-strategy), including the Redis/BullMQ durability provisions closing EDR-007.
- **Recovery Objectives:** a documented recovery point objective (RPO) and recovery time objective (RTO) are established and tested before Production launch in Butuan City, with the tightest objectives applied to Payments and Orders.

---

## Security Checklists

### Developer Checklist
- [ ] No secret, credential, or key is present in the diff
- [ ] All new input is validated server-side against a schema
- [ ] Authorization is checked per resource instance, not just per endpoint
- [ ] No deprecated/insecure pattern (raw SQL, unsanitized output, direct provider SDK calls outside the Payments module) is introduced

### Reviewer Checklist
- [ ] Authentication and Authorization are enforced correctly for every new endpoint
- [ ] Sensitive data handling matches [Encryption Strategy](#encryption-strategy)
- [ ] Logging captures security-relevant events without leaking sensitive data
- [ ] Any new external integration follows [Secrets Management](#secrets-management) and least-privilege scoping

### Release Checklist
- [ ] Dependency, SAST, secret, and container scans pass with no unresolved critical/high findings
- [ ] Security-sensitive changes have received manual review
- [ ] Backup/restore and rollback path are confirmed for any schema or infrastructure change

### Production Checklist
- [ ] Monitoring and alerting are active for the deployed change
- [ ] Incident response runbooks are current for any new attack surface introduced
- [ ] Rate limiting and idempotency behavior are verified in the live environment for any new critical-path endpoint

---

## Future Security Roadmap

| Item | Trigger |
|---|---|
| Multi-Factor Authentication (broader rollout) | Extended from Administrators to Merchants once available without contradicting Accessibility Non-Negotiables |
| Passkeys | Considered as a lower-friction alternative to password+MFA as platform and device support matures |
| Hardware Keys | Reserved for Super Administrator accounts given their platform-wide authority |
| Device Trust | Evaluated once Merchant POS devices are consistently identifiable/registrable, to reduce Offline POS tamper risk further |
| Advanced Fraud Detection | Layered on top of existing Payment/Order rules as transaction volume grows past what manual Administrator review can reasonably cover |
| Behavioral Analytics | Considered as part of the [Future AI](01-PRODUCT.md#core-product-modules) Strategic Pillar, applied to anomaly detection across Orders, Payments, and Account activity |

Every item above follows the same discipline as the rest of this document: it is adopted when a real, demonstrated need or scale threshold justifies it — never speculatively, and never at the cost of the Accessibility and Affordability Non-Negotiables that anchor [00-VISION.md](00-VISION.md).
