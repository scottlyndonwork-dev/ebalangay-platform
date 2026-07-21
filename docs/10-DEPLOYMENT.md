# 10-DEPLOYMENT.md

**eBalangay — Deployment, Infrastructure & Operations Handbook**

> This is the permanent infrastructure blueprint for eBalangay. It is subordinate to [00-VISION.md](00-VISION.md) through [11-TESTING.md](11-TESTING.md) for *why*, *what*, and *how* the platform is built and verified. It is the **operational elaboration**, not a redefinition, of [02-ARCHITECTURE.md § Deployment Architecture](02-ARCHITECTURE.md#deployment-architecture) and [03-DATABASE.md](03-DATABASE.md)'s backup/recovery sections — where this document and those overlap, this document adds operational depth (runbooks, checklists, SLOs) and defers to them for the underlying architectural decision.
>
> This document contains **no Dockerfiles, no GitHub Actions YAML, no Terraform, and no Kubernetes manifests** — only infrastructure strategy, operational procedure, and rationale.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Infrastructure Philosophy](#infrastructure-philosophy)
3. [Deployment Principles](#deployment-principles)
4. [Infrastructure Overview](#infrastructure-overview)
5. [Environment Strategy](#environment-strategy)
6. [Hosting Architecture](#hosting-architecture)
7. [Container Strategy](#container-strategy)
8. [CI/CD Strategy](#cicd-strategy)
9. [Environment Variables](#environment-variables)
10. [Database Deployment](#database-deployment)
11. [Storage Strategy](#storage-strategy)
12. [Caching Strategy](#caching-strategy)
13. [Queue Strategy](#queue-strategy)
14. [Monitoring Strategy](#monitoring-strategy)
15. [Logging Strategy](#logging-strategy)
16. [Observability](#observability)
17. [Backup Strategy](#backup-strategy)
18. [Disaster Recovery](#disaster-recovery)
19. [Performance Strategy](#performance-strategy)
20. [Cost Optimization](#cost-optimization)
21. [Production Readiness Checklist](#production-readiness-checklist)
22. [Deployment Checklist](#deployment-checklist)
23. [Rollback Checklist](#rollback-checklist)
24. [Incident Response](#incident-response)
25. [Operational Runbooks](#operational-runbooks)
26. [Multi-City Expansion Strategy](#multi-city-expansion-strategy)
27. [Future Infrastructure Evolution](#future-infrastructure-evolution)

---

## Executive Summary

eBalangay's infrastructure exists to make one promise operationally true: a Merchant's sale, once recorded, is never lost — per [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables). This document turns that promise into concrete infrastructure: how the Modular Monolith in [02-ARCHITECTURE.md](02-ARCHITECTURE.md) is actually deployed, monitored, backed up, and recovered across Development through Production, and how operations scale from a single city (Butuan) to a nationwide platform without a redesign, per [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy). It also operationalizes the Engineering Design Review's infrastructure-relevant findings directly — Redis/BullMQ durability (EDR-007) and Market/Region-aware scaling (EDR-003) are treated here as concrete operational procedures, not just architectural notes.

## Infrastructure Philosophy

Infrastructure is provisioned to match real, current load — never pre-built for aspirational scale the business hasn't earned yet, per [02-ARCHITECTURE.md § Cost Optimization](02-ARCHITECTURE.md#cost-optimization). At the same time, every operational decision preserves the option to scale without a rewrite, because [00-VISION.md § Long-Term Strategy](00-VISION.md#long-term-strategy) demands the platform still work a decade from now. Operability by a small team is a first-class requirement: a runbook that only a specialist can execute is itself an operational risk.

## Deployment Principles

| Principle | Application |
|---|---|
| Cloud Native | Services are stateless where possible, backed by managed PostgreSQL, Redis, and object storage, so compute can scale independently of state |
| Immutable Deployments | Every deployment is a new, versioned container image (per [Container Strategy](#container-strategy)); running containers are never patched in place |
| Infrastructure as Code | Every environment's infrastructure definition is version-controlled and reproducible — no manually-clicked, undocumented Production configuration |
| Automation First | Build, test, and deploy are fully automated via the [CI/CD Strategy](#cicd-strategy); manual deployment steps are treated as a defect to close, not a norm |
| Zero Downtime | Deployments use rolling/blue-green release so a Merchant recording a POS sale never experiences a deployment-caused outage |
| Security by Default | Every environment starts with least-privilege access and no public exposure beyond what's explicitly required, per [09-SECURITY.md § Infrastructure Security](09-SECURITY.md#infrastructure-security) |
| Observability First | A change is not considered deployable until its logging, monitoring, and alerting are in place — per [05-CLAUDE.md § Observability Standards](05-CLAUDE.md#observability-standards) |

---

## Infrastructure Overview

```mermaid
flowchart TB
    subgraph Edge["Edge / CDN"]
        CDN[Cloudflare CDN\nStatic assets, R2-served media]
    end

    subgraph FrontendHosting["Vercel"]
        Consumer[Consumer App]
        MerchantDash[Merchant Dashboard]
        AdminConsole[Admin Console]
    end

    subgraph BackendHosting["DigitalOcean"]
        API[NestJS API\nContainerized, Modular Monolith]
        Workers[BullMQ Workers]
    end

    subgraph DataLayer["Managed Data Services"]
        PG[(PostgreSQL - Managed)]
        Redis[(Redis - Managed)]
    end

    subgraph ObjectStore["Cloudflare R2"]
        R2[(Object Storage)]
    end

    subgraph ExternalProviders["External Providers"]
        PayMongo[PayMongo Gateway]
        Firebase[Firebase]
        Maps[Maps Provider]
    end

    subgraph ObservabilityStack["Observability"]
        Prometheus
        Grafana
        Loki
        Sentry
    end

    Consumer & MerchantDash & AdminConsole --> CDN
    Consumer & MerchantDash & AdminConsole --> API
    API --> PG
    API --> Redis
    API --> R2
    Workers --> Redis
    Workers --> PG
    API --> PayMongo
    API --> Firebase
    API --> Maps
    API -.->|metrics/logs| Prometheus
    API -.->|logs| Loki
    API -.->|errors| Sentry
    Workers -.->|metrics/logs| Prometheus
    Prometheus --> Grafana
    Loki --> Grafana
```

> **Callout:** Every arrow above is a credentialed, monitored connection — none is an implicit trust relationship, consistent with [09-SECURITY.md § Threat Model — Trust Boundaries](09-SECURITY.md#threat-model).

---

## Environment Strategy

| Environment | Purpose | Data | Access |
|---|---|---|---|
| Local Development | Individual engineer machines, Docker Compose mirroring Production services | Synthetic/seed data only, per [11-TESTING.md § Test Data Management](11-TESTING.md#test-data-management) | Engineer's own machine |
| Development | Shared, ephemeral integration environment for in-progress feature branches | Synthetic data | Engineering team |
| Testing | CI-provisioned, ephemeral, created and destroyed per test run | Synthetic, generated per run | CI system only |
| Staging | Production-like, stable environment for E2E, Performance, and pre-release Security testing per [11-TESTING.md § Test Environment Strategy](11-TESTING.md#test-environment-strategy) | Representative synthetic data | Engineering team, QA |
| Production | Live environment serving real Merchants and Customers | Real data, subject to [09-SECURITY.md](09-SECURITY.md) and the Philippine Data Privacy Act | Restricted, least-privilege, per [09-SECURITY.md § Identity Management](09-SECURITY.md#identity-management) |
| Sandbox | Isolated environment for third-party integration testing (PayMongo test mode, Firebase test project) without touching Staging/Production data | Synthetic, provider-test-mode data | Engineering team, integration partners |

---

## Hosting Architecture

| Layer | Provider | Rationale |
|---|---|---|
| Frontend | Vercel | Optimized for Next.js deployment; per-PR preview environments support review without a shared Staging bottleneck |
| Backend | DigitalOcean | Cost-appropriate managed container hosting for a Modular Monolith at Butuan-launch scale, per [02-ARCHITECTURE.md § Cost Optimization](02-ARCHITECTURE.md#cost-optimization) |
| Database | DigitalOcean Managed PostgreSQL | Removes operational burden of self-managed database administration from a small team |
| Redis | DigitalOcean Managed Redis | Same rationale as Database; managed persistence settings support the durability requirement in [03-DATABASE.md § Backup Strategy — Redis/BullMQ Durability](03-DATABASE.md#backup-strategy) |
| Storage | Cloudflare R2 | No egress fees, CDN-native serving of Product images and receipts |
| Monitoring | Self-hosted or managed Grafana/Prometheus/Loki, with Sentry as a managed SaaS for error tracking | Balances cost against the Observability First principle |

### Architecture Decision: Split Hosting (Vercel + DigitalOcean) over a Single Provider

| Aspect | Detail |
|---|---|
| WHY | Next.js frontend deployment is materially simpler and faster on Vercel than self-managed; the backend Modular Monolith needs container-level control Vercel's serverless model doesn't naturally offer |
| Benefits | Each layer runs on the platform best suited to it, at a cost appropriate to Butuan-launch scale |
| Trade-offs | Two providers to operate and monitor instead of one; cross-provider network latency between Vercel and DigitalOcean must be accounted for |
| Operational Impact | Two sets of credentials, two billing relationships, two incident-response contacts to maintain |
| Future Evolution | If scale or cost later favors consolidation, the backend's containerized, provider-agnostic design (per [02-ARCHITECTURE.md § Modular Monolith Structure](02-ARCHITECTURE.md#modular-monolith-structure)) allows a hosting migration without an application rewrite |

---

## Container Strategy

- **Docker Standards:** every deployable service (API, Workers) is built from a minimal, regularly-updated base image, scanned per [09-SECURITY.md § Vulnerability Management](09-SECURITY.md#vulnerability-management) before deployment.
- **Container Responsibilities:** one container role per concern — the API container serves HTTP traffic; a separate Worker container processes BullMQ jobs — so scaling one doesn't force scaling the other.
- **Image Versioning:** every image is tagged with an immutable identifier (e.g., a commit SHA), never `latest`, so a Production deployment is always traceable to an exact, reproducible build.

---

## CI/CD Strategy

```mermaid
flowchart LR
    PR[Pull Request] --> Build[Build Pipeline]
    Build --> TestPipeline[Test Pipeline\nsee 11-TESTING.md § CI/CD Testing Pipeline]
    TestPipeline --> Approval{Approval Gate}
    Approval -->|Approved| DeployStaging[Deploy to Staging]
    DeployStaging --> StagingValidation[Staging Validation]
    StagingValidation --> ProdApproval{Production Approval Gate}
    ProdApproval -->|Approved| DeployProd[Deploy to Production]
    DeployProd --> PostDeploy[Post-Deploy Validation\nsee 11-TESTING.md § Production Validation Checklist]
    PostDeploy -->|Failure detected| RollbackPipeline[Rollback Pipeline]
```

| Stage | Standard |
|---|---|
| Build Pipeline | Compiles, lints, and type-checks per [14-CODING-STANDARDS.md § Quality Gates](14-CODING-STANDARDS.md#quality-gates); produces a versioned container image |
| Test Pipeline | Executes the full pipeline defined in [11-TESTING.md § CI/CD Testing Pipeline](11-TESTING.md#cicd-testing-pipeline) — this document does not redefine test stages, only where they sit relative to deployment |
| Deployment Pipeline | Automated promotion from Staging to Production via GitHub Actions; no manual file copying or ad hoc deployment steps |
| Approval Gates | Staging deployment is automatic on passing CI; Production deployment requires an explicit human approval, given the financial/livelihood stakes described in [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) |
| Rollback Pipeline | A single, tested, automated action to redeploy the last known-good image — see [Rollback Checklist](#rollback-checklist) |

---

## Environment Variables

| Classification | Examples | Handling |
|---|---|---|
| Secrets | Database credentials, PayMongo/Firebase/R2 keys, JWT signing keys | Never committed to source control; injected per environment; rotated per [09-SECURITY.md § Secrets Management](09-SECURITY.md#secrets-management) |
| Configuration | Feature flags, rate-limit thresholds, log level | Version-controlled per environment, reviewed like code |
| Rotation | All secrets rotated on a defined schedule and immediately upon suspected compromise, per [09-SECURITY.md § Secrets Management](09-SECURITY.md#secrets-management) — rotation never requires an application code change |

---

## Database Deployment

- **Migration Strategy:** follows [03-DATABASE.md § Migration Strategy](03-DATABASE.md#migration-strategy) exactly — additive-first, applied automatically as part of the Deployment Pipeline, with destructive changes gated behind confirmation that dependent application code has fully migrated away.
- **Rollback Strategy:** every migration is either reversible or paired with an explicitly documented one-way justification and a tested rollback plan for the surrounding release, per [11-TESTING.md § Database Testing](11-TESTING.md#database-testing).
- **Connection Pooling:** the API and Worker containers share a connection pool sized to the managed PostgreSQL instance's connection limit, preventing pool exhaustion from independently scaling API and Worker replica counts without coordination.

## Storage Strategy

- **Cloudflare R2:** stores Product images, receipts, and Merchant verification documents, accessed only through the least-privilege API keys defined in [09-SECURITY.md § Secrets Management](09-SECURITY.md#secrets-management).
- **Backups:** R2 objects are durable by design (per [02-ARCHITECTURE.md § Disaster Recovery](02-ARCHITECTURE.md#disaster-recovery)); a periodic integrity check confirms referenced objects (from [03-DATABASE.md § File](03-DATABASE.md#condensed-domain-models) records) are retrievable.
- **Retention:** follows [03-DATABASE.md § Data Retention Policy](03-DATABASE.md#data-retention-policy) — soft-deleted Files are retained until their retention window expires, then reclaimed.

## Caching Strategy

- **Redis:** used for application caching (catalog/store reads) and BullMQ job storage, kept conceptually separate per [02-ARCHITECTURE.md § Caching Strategy](02-ARCHITECTURE.md#caching-strategy).
- **TTL:** cache entries carry a short, defined time-to-live appropriate to how often the underlying data changes; Order/Payment-critical data is never cached in a way that could be served stale at a decision point.
- **Invalidation:** cache entries are invalidated on the relevant Domain Event (e.g., a Product price change invalidates its cached catalog entry), not solely relied upon to expire naturally.
- **Warm-up:** high-traffic catalog data is pre-warmed after a deployment or cache flush to avoid a cold-cache latency spike immediately post-deploy.

## Queue Strategy

- **BullMQ:** processes Notification dispatch, POS Synchronization batches, and Report generation asynchronously, per [02-ARCHITECTURE.md § Event-Driven Architecture](02-ARCHITECTURE.md#event-driven-architecture).
- **Retries:** bounded, exponential backoff for transient failures; a business-rule failure (e.g., insufficient Stock) is never blindly retried.
- **Dead Letter Queue:** jobs exhausting retries are captured here and alert an Administrator, never silently dropped, per [13-BUSINESS-RULES.md § Audit Logs](13-BUSINESS-RULES.md#platform-rules).
- **Monitoring:** queue depth, job failure rate, and Dead Letter Queue size are tracked continuously per [Monitoring Strategy](#monitoring-strategy) — a growing queue depth is an early warning of a downstream problem, not just a performance metric.

> **Callout — Closing EDR-007 Operationally:** [03-DATABASE.md § Backup Strategy](03-DATABASE.md#backup-strategy) established that Redis persistence and a post-restart reconciliation check are required. Operationally, this means: Redis is configured with append-only-file persistence, and the [Operational Runbooks § Redis Failure](#operational-runbooks) below is the concrete procedure engineers follow when that reconciliation is needed.

---

## Monitoring Strategy

| Aspect | Standard |
|---|---|
| Metrics | Request latency, error rate, queue depth, database connection pool saturation, and replication lag are collected via Prometheus, per [02-ARCHITECTURE.md § Monitoring](02-ARCHITECTURE.md#monitoring) |
| Dashboards | Grafana dashboards exist per Bounded Context critical path (Orders, Payments, Inventory, Delivery) plus one platform-health overview for Administrators |
| Alerts | Routed to on-call/Administrator attention when a metric crosses its SLO threshold (see below), not merely logged silently |
| SLOs | Defined per critical-path operation (e.g., "99% of Order creation requests complete within the Performance budget in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes)") |
| SLIs | The measured metric backing each SLO (e.g., Order creation P99 latency, POS sync success rate) |

## Logging Strategy

- **Structured Logs:** every log entry is structured, per [02-ARCHITECTURE.md § Logging](02-ARCHITECTURE.md#logging), aggregated via Loki.
- **Correlation IDs:** every request/job carries a correlation ID propagated across module and service boundaries, enabling end-to-end tracing of a single Order through Orders → Payments → Delivery.
- **Retention:** general application logs are retained per [03-DATABASE.md § Data Retention Policy](03-DATABASE.md#data-retention-policy); security-relevant logs follow [09-SECURITY.md § Logging & Monitoring](09-SECURITY.md#logging--monitoring).
- **Audit Logs:** distinct from general application logs — immutable, permanent, per [13-BUSINESS-RULES.md § PLAT-005](13-BUSINESS-RULES.md#platform-rules) and [03-DATABASE.md § Audit Logging Strategy](03-DATABASE.md#audit-logging-strategy) — never mixed into rotated/purged general log storage.

## Observability

Tracing, Metrics, Logs, and Error Reporting (Sentry) together form one observability posture, per [02-ARCHITECTURE.md § Observability](02-ARCHITECTURE.md#observability) — a feature is not deployable until all four are wired for any critical-path change, per [05-CLAUDE.md § Observability Standards](05-CLAUDE.md#observability-standards) and [11-TESTING.md § Observability Validation](11-TESTING.md#observability-validation).

---

## Backup Strategy

| Asset | Standard |
|---|---|
| Database | Automated scheduled full backups plus continuous write-ahead-log archiving, per [03-DATABASE.md § Backup Strategy](03-DATABASE.md#backup-strategy) |
| Object Storage | Durable by design (Cloudflare R2); periodic integrity verification against `File` records |
| Configuration | Version-controlled Infrastructure as Code, recoverable from source control history |
| Secrets | Backed up in a dedicated, access-restricted secrets store, separate from general configuration backups, per [09-SECURITY.md § Secrets Management](09-SECURITY.md#secrets-management) |

Backup integrity is verified through periodic restore testing — an untested backup is not considered a valid backup, per [03-DATABASE.md § Backup Strategy](03-DATABASE.md#backup-strategy).

## Disaster Recovery

| Term | Definition at eBalangay |
|---|---|
| Recovery Time Objective (RTO) | The maximum acceptable time to restore Payments/Orders after a catastrophic failure; tightest of any subsystem, per recovery priority in [02-ARCHITECTURE.md § Disaster Recovery](02-ARCHITECTURE.md#disaster-recovery) |
| Recovery Point Objective (RPO) | The maximum acceptable data loss window, driven by write-ahead-log archiving frequency for Payments/Orders/Inventory |
| Failover | Managed database/Redis failover to a standby replica; application containers are stateless and redeployable to a healthy region without data migration |
| Business Continuity | Recovery priority order — Payments and Orders first, then Inventory, then Catalog/Merchant/Customer data, then Analytics/Reporting — exactly as [02-ARCHITECTURE.md § Disaster Recovery](02-ARCHITECTURE.md#disaster-recovery) and [03-DATABASE.md § Disaster Recovery](03-DATABASE.md#disaster-recovery) establish |

A documented, tested recovery runbook with concrete RTO/RPO values is required before Production launch in Butuan City — this document's [Operational Runbooks](#operational-runbooks) section is where that becomes executable procedure.

---

## Performance Strategy

- **Scaling:** stateless API/Worker containers scale horizontally first; the managed database scales vertically (and later via read replicas) before any architectural change is considered, per [02-ARCHITECTURE.md § Scalability Strategy](02-ARCHITECTURE.md#scalability-strategy).
- **Horizontal Scaling:** additional API container replicas absorb increased request volume; additional Worker replicas absorb increased queue depth — scaled independently per [Container Strategy](#container-strategy).
- **Vertical Scaling:** applied to the managed PostgreSQL instance first, since it is the hardest layer to horizontally scale early on.
- **Caching:** per [Caching Strategy](#caching-strategy), reduces database load for read-heavy, infrequently-changing data.
- **Database Optimization:** query and index review per [03-DATABASE.md § Query Optimization Guidelines](03-DATABASE.md#query-optimization-guidelines) before reaching for additional hardware.

## Cost Optimization

| Category | Approach |
|---|---|
| Infrastructure Costs | Provisioned to match current Butuan-stage load, not projected national scale, per [02-ARCHITECTURE.md § Cost Optimization](02-ARCHITECTURE.md#cost-optimization) |
| Scaling Costs | Horizontal scale-out triggers are threshold-based (per [Monitoring Strategy](#monitoring-strategy) SLIs), not scheduled ahead of demonstrated need |
| Storage Costs | Cloudflare R2's no-egress-fee model directly reduces cost as Product image and receipt volume grows |
| Monitoring Costs | Self-hosted Grafana/Prometheus/Loki trades operational effort for lower cost at current scale; Sentry (SaaS) is retained where error-tracking quality materially benefits from a managed service |

---

## Production Readiness Checklist

- [ ] [11-TESTING.md § Release Readiness Checklist](11-TESTING.md#release-readiness-checklist) satisfied
- [ ] RTO/RPO values documented and the recovery runbook tested at least once, per [Disaster Recovery](#disaster-recovery)
- [ ] Monitoring, alerting, and dashboards live for every critical path
- [ ] Secrets rotated and scoped to least privilege for the Production environment specifically
- [ ] Rollback Pipeline tested successfully in Staging

## Deployment Checklist

- [ ] CI/CD pipeline green through [Test Pipeline](#cicd-strategy)
- [ ] Migration plan reviewed per [Database Deployment](#database-deployment) if schema changed
- [ ] Production Approval Gate explicitly granted
- [ ] Post-deploy validation per [11-TESTING.md § Production Validation Checklist](11-TESTING.md#production-validation-checklist) scheduled immediately following deployment

## Rollback Checklist

- [ ] Last known-good image identity confirmed
- [ ] Database migration rollback plan confirmed compatible with the prior application version
- [ ] Rollback executed via the automated Rollback Pipeline, never a manual, ad hoc redeploy
- [ ] Post-rollback validation confirms the platform returned to its last known-good state, including queue/job state per [Queue Strategy](#queue-strategy)

---

## Incident Response

Follows [09-SECURITY.md § Incident Response](09-SECURITY.md#incident-response) for security-classified incidents; for operational incidents (outage, degraded performance) the same phases apply:

| Phase | Standard |
|---|---|
| Detection | Alerting per [Monitoring Strategy](#monitoring-strategy) SLO breaches; any engineer or Administrator can escalate a suspected incident |
| Escalation | A defined on-call rotation and escalation path exists before Production launch — no incident should require guessing who to contact |
| Recovery | The relevant [Operational Runbook](#operational-runbooks) is executed; recovery priority follows [Disaster Recovery § Business Continuity](#disaster-recovery) |
| Postmortem | Every incident produces a documented postmortem; a revealed gap in this document or [09-SECURITY.md](09-SECURITY.md) is closed as a formal document update, per [05-CLAUDE.md § Continuous Improvement](05-CLAUDE.md#continuous-improvement) |

---

## Operational Runbooks

> Each runbook below states the trigger, immediate action, and recovery verification. Detailed step-by-step commands are maintained in the operational tooling itself, not duplicated here as static text that could drift from reality.

| Runbook | Trigger | Immediate Action | Recovery Verification |
|---|---|---|---|
| Database Failure | Managed PostgreSQL unreachable or failed health check | Confirm managed failover to standby; if unavailable, initiate restore from latest backup per [Backup Strategy](#backup-strategy) | Payments/Orders read-write confirmed; [11-TESTING.md § Smoke Testing Checklist](11-TESTING.md#smoke-testing-checklist) passes |
| API Failure | API container crash-looping or failing health checks | Roll back to last known-good image per [Rollback Checklist](#rollback-checklist); scale out healthy replicas | Error rate returns to SLO baseline in [Monitoring Strategy](#monitoring-strategy) |
| Redis Failure | Redis unreachable or restarted unexpectedly | Confirm AOF persistence restored state; run the post-restart job-reconciliation check per [03-DATABASE.md § Backup Strategy — Redis/BullMQ Durability](03-DATABASE.md#backup-strategy) to recover any accepted-but-unprocessed job | Queue depth and Dead Letter Queue size return to baseline; no duplicate job side-effects observed |
| Payment Failure | PayMongo gateway unreachable or elevated error rate | Confirm outage is provider-side (not a credential/configuration issue on eBalangay's end); Orders remain in `PaymentPending` per [13-BUSINESS-RULES.md § Payment Lifecycle](13-BUSINESS-RULES.md#state-machines) rather than being force-failed | Payment success rate returns to baseline; no Order incorrectly marked Confirmed without a verified Payment |
| Storage Failure | Cloudflare R2 unreachable or objects unretrievable | Confirm provider-side status; serve degraded (placeholder image) experience rather than blocking core Order/POS flows | Object retrieval success rate returns to baseline |
| Deployment Failure | Deployment Pipeline fails mid-rollout or post-deploy validation fails | Execute [Rollback Checklist](#rollback-checklist) immediately | Platform confirmed at last known-good state |
| High Error Rate | Error rate SLO breached per [Monitoring Strategy](#monitoring-strategy) | Identify affected Bounded Context via correlation-ID tracing per [Logging Strategy](#logging-strategy); roll back if traced to a recent deployment | Error rate returns to baseline |
| High Latency | Latency SLO breached for a critical-path operation | Check for a database query regression per [03-DATABASE.md § Query Optimization Guidelines](03-DATABASE.md#query-optimization-guidelines) or a queue backlog per [Queue Strategy](#queue-strategy); scale out if load-driven | Latency returns to budget in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes) |

---

## Multi-City Expansion Strategy

| Stage | Infrastructure Action |
|---|---|
| Butuan | Single-region deployment; modest container counts; correctness and reliability prioritized over throughput, per [02-ARCHITECTURE.md § Scalability Strategy](02-ARCHITECTURE.md#scalability-strategy) |
| Caraga | Horizontal scale-out of API/Worker containers; Market/Region-scoped Administrator access (per [03-DATABASE.md § Market / Region](03-DATABASE.md#full-domain-model-documentation), closing EDR-003) becomes operationally load-bearing as more than one region is active simultaneously |
| Mindanao | Read replica introduced for Reporting/Analytics load, per [03-DATABASE.md § Replication Strategy](03-DATABASE.md#replication-strategy); monitoring dashboards segmented per Market/Region for Administrator visibility |
| Philippines | Evaluate multi-region hosting and CDN expansion for latency-sensitive markets; Bounded Contexts under highest sustained load become candidates for extraction into independently scaled services, per [02-ARCHITECTURE.md § Future Evolution](02-ARCHITECTURE.md#future-evolution) |

This progression is infrastructure's direct operational expression of [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy) — no stage's infrastructure is built ahead of the business actually operating at that stage.

## Future Infrastructure Evolution

| Evolution | Trigger |
|---|---|
| Microservices | A Bounded Context under disproportionate load or team-ownership pressure is extracted into an independently deployed service, per [02-ARCHITECTURE.md § Future Evolution](02-ARCHITECTURE.md#future-evolution) — most plausibly Orders, Payments, or Delivery as national scale approaches |
| Multi-region | Introduced once a specific geographic market's latency or regulatory requirements justify it — not before |
| CDN Expansion | Cloudflare's edge network is extended for additional static/media content as traffic grows past what the current CDN configuration comfortably serves |
| High Availability | Multi-zone/multi-node database and Redis configurations are introduced once single-instance failure risk becomes disproportionate to the platform's actual uptime requirements at that stage |
| Multi-cloud | Considered only if a genuine resilience or regulatory need arises — never adopted for its own sake, given the operational overhead it adds for a small team |

Every evolution above follows the same discipline as the rest of this document: adopted when a real, demonstrated need or scale threshold justifies it, never speculatively, and never at the cost of the small-team operability this handbook is built to protect.
