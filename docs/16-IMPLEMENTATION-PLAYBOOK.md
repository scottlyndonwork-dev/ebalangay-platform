# 16-IMPLEMENTATION-PLAYBOOK.md

**eBalangay — Engineering Execution Handbook**

> This document defines **how** eBalangay is built — the sequencing, gates, and vertical-slice discipline that turn the approved documents into working software. It does not define **what** eBalangay is; that is the job of [00-VISION.md](00-VISION.md) through [15-GLOSSARY.md](15-GLOSSARY.md).
>
> **Division of labor (read this before the rest of the document):** this playbook does not restate content already owned elsewhere — it sequences and applies it.
> - *When* things ship (business-phase timing) is owned by [06-ROADMAP.md § Development Phases](06-ROADMAP.md#development-phases). This playbook's [Module Implementation Order](#module-implementation-order) is a **dependency-based build sequence**, not a competing delivery timeline — see the callout there for how the two reconcile.
> - *How Claude behaves* is owned by [05-CLAUDE.md](05-CLAUDE.md). This playbook's [AI-Assisted Development Workflow](#ai-assisted-development-workflow) and [AI Guardrails](#ai-guardrails) apply that Constitution to vertical-slice execution specifically — they do not redefine it.
> - *Contribution process, ownership, and human review workflow* are owned by [08-CONTRIBUTING.md](08-CONTRIBUTING.md). This playbook's [Human Review Workflow](#human-review-workflow) and [Change Management](#change-management) point to it rather than re-deriving it.
> - *Code-level standards* are owned by [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md); *testing strategy* by [11-TESTING.md](11-TESTING.md); *decisions* by [07-DECISIONS.md](07-DECISIONS.md).
>
> This document contains **no implementation code, no source files, no GitHub Issues, and no sprint tasks** — execution strategy and sequencing only.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Implementation Philosophy](#implementation-philosophy)
3. [Engineering Principles](#engineering-principles)
4. [Implementation Lifecycle](#implementation-lifecycle)
5. [Repository Initialization](#repository-initialization)
6. [Foundation Phase](#foundation-phase)
7. [Module Implementation Order](#module-implementation-order)
8. [Vertical Slice Development](#vertical-slice-development)
9. [Feature Completion Checklist](#feature-completion-checklist)
10. [AI-Assisted Development Workflow](#ai-assisted-development-workflow)
11. [Human Review Workflow](#human-review-workflow)
12. [Refactoring Strategy](#refactoring-strategy)
13. [Documentation Synchronization](#documentation-synchronization)
14. [Change Management](#change-management)
15. [Release Gates](#release-gates)
16. [AI Guardrails](#ai-guardrails)
17. [Risk Management](#risk-management)
18. [Continuous Improvement](#continuous-improvement)
19. [Appendices](#appendices)

---

## Executive Summary

Every approved document from [00-VISION.md](00-VISION.md) to [15-GLOSSARY.md](15-GLOSSARY.md) describes a correct, coherent platform on paper. This playbook exists because *correct on paper* and *correctly built, in the correct order* are not the same thing — a team or an AI agent that implements Payments before Identity is stable, or POS before Inventory reservations are proven, will produce working-looking code that quietly violates dependencies no one checked. Implementation discipline is critical precisely because eBalangay's Non-Negotiables — a lost sale is a critical failure, a Merchant's trust is never spent for speed — are only as real as the order and rigor in which the system was actually built. This playbook is the concrete, sequenced answer to "what do I build right now, in what order, and how do I know it's actually done."

## Implementation Philosophy

| Principle | Application | WHY |
|---|---|---|
| Build the Foundation First | [Foundation Phase](#foundation-phase) completes before any Bounded Context implementation begins | Every later module depends on Configuration, Logging, Database, and Auth existing correctly once — retrofitting them mid-flight is far more expensive than sequencing them first, per [06-ROADMAP.md § Phase 0](06-ROADMAP.md#phase-0--foundation) |
| Build Vertically by Domain | Each module is built end-to-end (Business Rules → API) per [Vertical Slice Development](#vertical-slice-development), never horizontally (all controllers, then all services, then all repositories) | A vertical slice is independently testable and shippable; a horizontal layer isn't usable until every layer above and below it also exists |
| Complete One Module Before Starting Another | [Module Implementation Order](#module-implementation-order) is followed in sequence, not worked in parallel by default | Prevents partially-built, mutually-dependent modules from blocking each other's completion — see [Risk Management § Architecture Drift](#risk-management) |
| Never Bypass Architecture | Every module's implementation respects [02-ARCHITECTURE.md § Bounded Contexts](02-ARCHITECTURE.md#bounded-contexts) and [Modular Monolith Structure](02-ARCHITECTURE.md#modular-monolith-structure) | A boundary crossed "just this once for speed" is exactly how the Modular Monolith degrades into an unstructured one |
| Documentation Drives Implementation | Code is never written against an assumption not present in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), [03-DATABASE.md](03-DATABASE.md), or [04-API.md](04-API.md) | This is what keeps the documents the actual source of truth, not a stale snapshot — see [Documentation Synchronization](#documentation-synchronization) |
| Quality over Speed | A slower, correct vertical slice beats a fast, partially-tested one | Consistent with [11-TESTING.md § Quality Philosophy](11-TESTING.md#quality-philosophy) — quality is verified, not assumed |
| Automation Wherever Practical | CI/CD, testing, and quality gates run automatically from [Foundation Phase](#foundation-phase) onward | Manual, repeatable steps are a defect to close, per [10-DEPLOYMENT.md § Deployment Principles — Automation First](10-DEPLOYMENT.md#deployment-principles) |

## Engineering Principles

| Principle | Application |
|---|---|
| Single Source of Truth | Every business fact, type, and validation rule is defined exactly once — in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) for logic, `packages/types`/`packages/validation` for its code representation |
| API First | No client-specific endpoint is ever built; every capability is built once in [04-API.md](04-API.md)'s contract and consumed identically by Web, Mobile, and future Desktop |
| Offline First | Any module touching Orders, Inventory, or POS states its offline/degraded behavior explicitly before implementation begins, per [02-ARCHITECTURE.md § Offline-First Strategy](02-ARCHITECTURE.md#offline-first-strategy) |
| Mobile Ready | Every feature is built as a shared package first, per [02-ARCHITECTURE.md § Shared Package Architecture](02-ARCHITECTURE.md#shared-package-architecture) — Mobile consumption is never an afterthought bolted on later |
| Shared Packages First | Business logic, validation, and types are written in `packages/*` before any app-specific UI is built against them |
| Security by Design | [09-SECURITY.md](09-SECURITY.md) controls are part of a module's first implementation, not a follow-up hardening pass |
| Testing by Default | A vertical slice is not "built" until its [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done) is satisfied |
| Incremental Delivery | Each completed vertical slice is independently mergeable and demonstrable, per [08-CONTRIBUTING.md § Contributing Philosophy — Small Incremental Changes](08-CONTRIBUTING.md#contributing-philosophy) |
| Continuous Refactoring | Refactoring happens within the module currently being built, per [Refactoring Strategy](#refactoring-strategy) — never deferred to a dedicated "cleanup sprint" |
| Backward Compatibility | A shared package or API change never silently breaks an existing consumer, per [04-API.md § API Versioning Strategy](04-API.md#api-versioning-strategy) |

---

## Implementation Lifecycle

```mermaid
flowchart TD
    Idea --> ArchValidation[Architecture Validation]
    ArchValidation --> ADRReview[ADR Review]
    ADRReview --> Planning
    Planning --> Implementation
    Implementation --> Testing
    Testing --> DocUpdate[Documentation Update]
    DocUpdate --> CodeReview[Code Review]
    CodeReview --> Integration
    Integration --> Release
    Release --> Monitoring
    Monitoring --> ContinuousImprovement[Continuous Improvement]
    ContinuousImprovement -.->|feeds back into| Idea
```

| Stage | What Happens | Owning Document |
|---|---|---|
| Idea | A need is identified — a Roadmap Phase task, a bug, a gap the [Engineering Design Review](EDR-REPORT.md) surfaced | [06-ROADMAP.md](06-ROADMAP.md) |
| Architecture Validation | Confirms the idea fits [02-ARCHITECTURE.md § Bounded Contexts](02-ARCHITECTURE.md#bounded-contexts) without a boundary violation | [02-ARCHITECTURE.md](02-ARCHITECTURE.md) |
| ADR Review | Checks whether the idea touches an existing [07-DECISIONS.md](07-DECISIONS.md) ADR, or needs a new one | [07-DECISIONS.md](07-DECISIONS.md) |
| Planning | Broken into milestones/tasks/subtasks per [05-CLAUDE.md § Task Planning Framework](05-CLAUDE.md#task-planning-framework) | [05-CLAUDE.md](05-CLAUDE.md) |
| Implementation | Built as a [Vertical Slice](#vertical-slice-development) | This document |
| Testing | Satisfies [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done) | [11-TESTING.md](11-TESTING.md) |
| Documentation Update | Per [Documentation Synchronization](#documentation-synchronization) | This document |
| Code Review | Per [08-CONTRIBUTING.md § Review Process](08-CONTRIBUTING.md#review-process) | [08-CONTRIBUTING.md](08-CONTRIBUTING.md) |
| Integration | Merged per [08-CONTRIBUTING.md § Branching Strategy](08-CONTRIBUTING.md#branching-strategy) | [08-CONTRIBUTING.md](08-CONTRIBUTING.md) |
| Release | Per [10-DEPLOYMENT.md § Deployment Checklist](10-DEPLOYMENT.md#deployment-checklist) | [10-DEPLOYMENT.md](10-DEPLOYMENT.md) |
| Monitoring | Per [10-DEPLOYMENT.md § Monitoring Strategy](10-DEPLOYMENT.md#monitoring-strategy) | [10-DEPLOYMENT.md](10-DEPLOYMENT.md) |
| Continuous Improvement | Feeds back into the next Idea, per [Continuous Improvement](#continuous-improvement) | This document |

---

## Repository Initialization

> Follows [14-CODING-STANDARDS.md § Repository Standards](14-CODING-STANDARDS.md#repository-standards) exactly — this section states only the **creation order**, not the structure itself.

```mermaid
flowchart LR
    A[1. Monorepo scaffold] --> B[2. Workspace configuration]
    B --> C[3. Shared packages - empty, typed]
    C --> D[4. Applications - apps/web, apps/api, apps/mobile scaffolds]
    D --> E[5. Infrastructure - infrastructure/]
    E --> F[6. Developer tooling - tools/]
    F --> G[7. CI/CD foundation]
```

| Step | WHY This Order |
|---|---|
| 1. Monorepo scaffold | Everything else lives inside it; created first per [ADR-0007](07-DECISIONS.md#adr-0007--monorepo-architecture-over-polyrepo) |
| 2. Workspace configuration | Package resolution must work before any package or app can import another |
| 3. Shared packages (empty, typed) | `packages/types`, `validation`, `api-client`, `auth` exist as empty-but-typed contracts before any app is built against them, per [Engineering Principles § Shared Packages First](#engineering-principles) |
| 4. Applications | `apps/web`, `apps/api`, `apps/mobile` scaffolds are created once they have real packages to import — never scaffolded with inline logic that packages should own |
| 5. Infrastructure | Deployment configuration is defined once there's something deployable, per [10-DEPLOYMENT.md](10-DEPLOYMENT.md) |
| 6. Developer tooling | Lint/format/codegen tooling is added once the shape of the codebase it operates on exists |
| 7. CI/CD foundation | The pipeline is wired last in this list only because it needs steps 1–6 to have something to build/test/deploy — but it is still part of [Foundation Phase](#foundation-phase), completed before any Bounded Context work begins |

---

## Foundation Phase

| # | Step | Entry Criteria | Exit Criteria |
|---|---|---|---|
| 1 | Repository | [Repository Initialization](#repository-initialization) steps 1–2 complete | Monorepo scaffold exists; a placeholder change can be committed |
| 2 | Tooling | Repository exists | Lint, format, and type-check run successfully across the empty scaffold |
| 3 | Shared Packages | Tooling in place | `packages/types`, `validation`, `api-client`, `auth`, `config`, `constants`, `utils` exist with at least placeholder exports |
| 4 | Configuration | Shared packages exist | `packages/config` provides environment-scoped access with no hardcoded value anywhere in the scaffold |
| 5 | Logging | Configuration in place | Structured logging with correlation-ID propagation works end-to-end for a placeholder request, per [02-ARCHITECTURE.md § Logging](02-ARCHITECTURE.md#logging) |
| 6 | Error Handling | Logging in place | The standard error shape from [04-API.md § Error Handling Standards](04-API.md#error-handling-standards) is wired for at least one placeholder endpoint |
| 7 | Database | Error handling in place | PostgreSQL is provisioned per environment, per [03-DATABASE.md § Schema Organization](03-DATABASE.md#schema-organization) |
| 8 | Prisma | Database provisioned | Prisma connects and can run a placeholder migration |
| 9 | Redis | Prisma working | Redis is provisioned for both caching and BullMQ, with persistence configured per [03-DATABASE.md § Backup Strategy — Redis/BullMQ Durability](03-DATABASE.md#backup-strategy) |
| 10 | Authentication | Redis working | Better Auth (per [ADR-0025](07-DECISIONS.md#adr-0025--better-auth-for-identity-and-session-management)) issues and validates a real session for one actor type |
| 11 | Authorization | Authentication working | RBAC per [13-BUSINESS-RULES.md § Roles, Permissions & RBAC](13-BUSINESS-RULES.md#roles-permissions--rbac) enforces at least an allow/deny check on one placeholder endpoint |
| 12 | Audit Logging | Authorization working | An action taken through the placeholder endpoint is recorded immutably per [03-DATABASE.md § Audit Logging Strategy](03-DATABASE.md#audit-logging-strategy) |

**Foundation Phase Exit Criteria (overall):** all 12 steps above pass, and the full CI/CD pipeline (per [11-TESTING.md § CI/CD Testing Pipeline](11-TESTING.md#cicd-testing-pipeline)) runs a change from commit to Staging with no manual step — matching [06-ROADMAP.md § Phase 0 Exit Criteria](06-ROADMAP.md#phase-0--foundation) exactly, since this section is that Phase's implementation-level detail.

---

## Module Implementation Order

> **Callout — Reconciling this section with [06-ROADMAP.md](06-ROADMAP.md):** the order below is a **Bounded-Context dependency sequence** — it states what technically depends on what, for a from-scratch, dependency-correct build. It is **not** a delivery-priority override of [06-ROADMAP.md § Development Phases](06-ROADMAP.md#development-phases). Where the two appear to disagree — most notably POS and Delivery, which depend only on Identity/Catalog/Inventory/Orders yet are prioritized *earlier* in the Roadmap's Phase 4–5 than Warehouse/Reports/Analytics — the Roadmap wins for *when a module ships to users*, because POS and Delivery satisfy Non-Negotiables per [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) that override pure dependency ordering. Read this section as "what must exist before what can be correctly built," and the Roadmap as "what we choose to build first anyway, and why."

| Order | Module | WHY It Sits Here |
|---|---|---|
| 1 | Identity | Every other module needs an authenticated, authorized actor to act as — the root of the [Dependencies](06-ROADMAP.md#dependencies) graph |
| 2 | Merchant | The seller-side actor every Store, Product, and Order ultimately belongs to |
| 3 | Store | Depends on an Approved Merchant existing (MERCH-001) before a Store can be created |
| 4 | Catalog | Depends on an Approved Store to list a Product against |
| 5 | Inventory | Depends on Catalog existing — Stock is tracked per Product Variant |
| 6 | Customer | Independently simple (no dependency on Merchant/Catalog), but sequenced here because it's needed before Orders |
| 7 | Orders | Depends on Catalog (what's being ordered), Inventory (reservation), and Customer (who's ordering) all existing |
| 8 | Payments | Depends on Orders existing — a Payment always settles a specific Order |
| 9 | Delivery | Depends on Orders (and Payments, since COD/confirmed-order state gates fulfillment) |
| 10 | Notifications | Depends on every above module existing, since it reacts to their Domain Events |
| 11 | Reports | Depends on Orders/Payments/Inventory data existing to aggregate |
| 12 | Analytics | Depends on Reports' underlying data pipeline |
| 13 | Warehouse | Extends Inventory for multi-location Merchants — deliberately after core Inventory is proven, not before |
| 14 | POS | Depends on Inventory (reservation) and Orders (shared reservation logic) being stable — see the reconciliation callout above for why the Roadmap still ships this early despite its dependency position |
| 15 | AI | Depends on a mature dataset across Orders/Payments/Inventory existing to have anything meaningful to act on, per [00-VISION.md § Strategic Pillars — AI](00-VISION.md#strategic-pillars) |
| 16 | Public APIs | Depends on the full internal API surface being stable enough to expose a scoped subset, per [04-API.md § Future API Evolution](04-API.md#future-api-evolution) |
| 17 | Future Integrations | By definition depends on whatever specific need triggers them, per [07-DECISIONS.md § Future Decisions](07-DECISIONS.md#future-decisions) |

---

## Vertical Slice Development

Every feature/module completes every layer below, **in this order**, before implementation moves to the next feature:

```mermaid
flowchart TD
    BR[Business Rules\n13-BUSINESS-RULES.md] --> DB[Database\n03-DATABASE.md]
    DB --> Domain[Domain Layer]
    Domain --> Repo[Repositories]
    Repo --> App[Application Layer]
    App --> API[API\n04-API.md]
    API --> Validation
    Validation --> Testing[Testing\n11-TESTING.md]
    Testing --> Docs[Documentation]
    Docs --> Monitoring
    Monitoring --> Security[Security Review\n09-SECURITY.md]
    Security --> Done{Feature Complete}
```

| Layer | Standard |
|---|---|
| Business Rules | The Rule ID(s) this feature implements are confirmed to exist in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), or proposed as new rules first, per [05-CLAUDE.md § Claude's Responsibilities](05-CLAUDE.md#claudes-responsibilities) |
| Database | Schema matches [03-DATABASE.md § Domain Models](03-DATABASE.md#domain-models) exactly before any code is written against it |
| Domain | Entities/Value Objects/Domain Services encode the Rule IDs, per [02-ARCHITECTURE.md § Domain-Driven Design](02-ARCHITECTURE.md#domain-driven-design) |
| Repositories | The only path from Domain to persistence, per [14-CODING-STANDARDS.md § NestJS Standards](14-CODING-STANDARDS.md#nestjs-standards) |
| Application Layer | Orchestrates the use case; contains no business logic itself |
| API | Matches [04-API.md § Module APIs](04-API.md#module-apis) exactly |
| Validation | Shared Zod schemas in `packages/validation`, enforced both client- and server-side |
| Testing | Satisfies [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done) |
| Documentation | Per [Documentation Synchronization](#documentation-synchronization) |
| Monitoring | A critical-path feature emits a metric before being considered complete, per [05-CLAUDE.md § Observability Standards](05-CLAUDE.md#observability-standards) |
| Security | Satisfies [09-SECURITY.md](09-SECURITY.md) controls relevant to the feature |

> **Callout — Why This Order, Not "API First, Fill In Later":** starting from Business Rules and Database (not the API surface) prevents building a plausible-looking endpoint whose underlying data model or business logic doesn't actually hold — exactly the class of gap the [Engineering Design Review](EDR-REPORT.md) found when documents were written top-down without this discipline enforced on the code that followed.

---

## Feature Completion Checklist

Every feature satisfies all of the following before being considered complete:

- [ ] **Business Rules** — traceable Rule ID(s), including Exception Flow
- [ ] **Architecture** — no Bounded Context boundary violation, per [02-ARCHITECTURE.md](02-ARCHITECTURE.md)
- [ ] **Security** — per [09-SECURITY.md § Security Checklists](09-SECURITY.md#security-checklists)
- [ ] **Performance** — critical-path budget met, per [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes)
- [ ] **Accessibility** — per [12-DESIGN-SYSTEM.md § Accessibility Checklist](12-DESIGN-SYSTEM.md#accessibility-checklist)
- [ ] **Logging** — structured, correlation-ID-tagged, no sensitive data
- [ ] **Metrics** — emitted for any critical-path operation
- [ ] **Documentation** — per [Documentation Synchronization](#documentation-synchronization)
- [ ] **Testing** — per [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done)
- [ ] **Code Review** — per [08-CONTRIBUTING.md § Review Process](08-CONTRIBUTING.md#review-process)
- [ ] **Deployment Readiness** — per [10-DEPLOYMENT.md § Deployment Checklist](10-DEPLOYMENT.md#deployment-checklist)
- [ ] **Definition of Done** — per [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done) and [14-CODING-STANDARDS.md § Definition of Done](14-CODING-STANDARDS.md#definition-of-done)

---

## AI-Assisted Development Workflow

> This section applies [05-CLAUDE.md](05-CLAUDE.md)'s Constitution specifically to [Vertical Slice Development](#vertical-slice-development) sequencing — it does not redefine Claude's behavior.

| Step | Application to This Playbook |
|---|---|
| Plan work | Per [05-CLAUDE.md § Task Planning Framework](05-CLAUDE.md#task-planning-framework), a Claude Code session breaks a module (per [Module Implementation Order](#module-implementation-order)) into the [Vertical Slice](#vertical-slice-development)'s layers as its milestones/tasks |
| Break work into small tasks | Each vertical-slice layer is its own task, never bundled into one giant "implement the module" task |
| Verify architecture before coding | Per [05-CLAUDE.md § Thinking Framework](05-CLAUDE.md#thinking-framework), before touching a layer, Claude confirms the prior layer in the vertical slice actually exists and is correct |
| Reuse shared packages | Before writing new logic, Claude checks `packages/*` for an existing implementation, per [05-CLAUDE.md § Claude's Responsibilities](05-CLAUDE.md#claudes-responsibilities) |
| Avoid duplication | Business logic, validation, and types are written once in the appropriate package, never per-platform |
| Validate business rules | Every Domain object built during the vertical slice traces to a Rule ID before implementation proceeds to the next layer |
| Update documentation | Per [Documentation Synchronization](#documentation-synchronization), in the same change, not a follow-up |
| Suggest ADRs | If a vertical slice reveals a decision meeting [07-DECISIONS.md § ADR Philosophy](07-DECISIONS.md#adr-philosophy)'s bar, Claude proposes it rather than deciding unilaterally |
| Self-review generated code | Per [05-CLAUDE.md § Coding Workflow — Self Review](05-CLAUDE.md#coding-workflow), walked against [14-CODING-STANDARDS.md § Code Review Checklist](14-CODING-STANDARDS.md#code-review-checklist) before presenting the change |

**Conflict Handling:** if a requirement conflicts with an existing Rule ID, ADR, or architectural boundary, Claude stops and requests clarification rather than picking a side silently — per [05-CLAUDE.md § AI Prompting Rules](05-CLAUDE.md#ai-prompting-rules) and the precedent set when the [Engineering Design Review](EDR-REPORT.md) found and fixed exactly this class of silent conflict.

---

## Human Review Workflow

Follows [08-CONTRIBUTING.md § Review Process](08-CONTRIBUTING.md#review-process) exactly — Architecture, Business, Code, Security, Performance, Accessibility, and Documentation Review, applied per [Vertical Slice Development](#vertical-slice-development)'s completed layers rather than to an entire module at once, so review happens incrementally alongside implementation, not as one large end-of-module review.

---

## Refactoring Strategy

| Aspect | Standard |
|---|---|
| Safe Refactoring | Refactors only the code the current vertical slice actually touches, per [14-CODING-STANDARDS.md § Refactoring Guidelines](14-CODING-STANDARDS.md#refactoring-guidelines) |
| When Refactoring Is Required | A genuine Code Smell (per [14-CODING-STANDARDS.md § Refactoring Guidelines](14-CODING-STANDARDS.md#refactoring-guidelines)) blocks correctly completing the current layer |
| When Refactoring Should Be Postponed | The smell exists in a module not currently being touched — logged as Technical Debt (below) instead of refactored opportunistically |
| Technical Debt Management | Recorded explicitly with the reason it was accepted and the condition under which it should be resolved, per [08-CONTRIBUTING.md § Issue Management](08-CONTRIBUTING.md#issue-management) — never left as unspoken tribal knowledge |
| Regression Prevention | Every refactor is covered by the existing test suite before it starts, per [11-TESTING.md § Regression Testing Checklist](11-TESTING.md#regression-testing-checklist) — a refactor with no test coverage is not a refactor, it's a rewrite with unknown risk |

---

## Documentation Synchronization

| Change Type | Document(s) That Must Update |
|---|---|
| Architecture changes | [07-DECISIONS.md](07-DECISIONS.md) (new/superseded ADR) + [02-ARCHITECTURE.md](02-ARCHITECTURE.md) |
| Business changes | [01-PRODUCT.md](01-PRODUCT.md) + [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) |
| Security changes | [09-SECURITY.md](09-SECURITY.md) |
| API changes | [04-API.md](04-API.md) |
| Database changes | [03-DATABASE.md](03-DATABASE.md) |
| Deployment changes | [10-DEPLOYMENT.md](10-DEPLOYMENT.md) |
| Coding practice changes | [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) |
| New terminology | [15-GLOSSARY.md](15-GLOSSARY.md) — before the term is used anywhere else |
| Testing strategy changes | [11-TESTING.md](11-TESTING.md) |
| Process/workflow changes | [08-CONTRIBUTING.md](08-CONTRIBUTING.md) or this document, per the division of labor in this document's header |

> **Callout:** This table is deliberately mechanical — a change that doesn't map cleanly to a row above is a signal the change itself is under-scoped or spans a boundary that needs [Change Management](#change-management)'s evaluation before proceeding.

---

## Change Management

| Change Type | Evaluation |
|---|---|
| New Features | Against [01-PRODUCT.md § Feature Prioritization Framework](01-PRODUCT.md#feature-prioritization-framework) and placement on [06-ROADMAP.md](06-ROADMAP.md) |
| Breaking Changes | Require a new [04-API.md § API Versioning Strategy](04-API.md#api-versioning-strategy) version or a documented migration path per [08-CONTRIBUTING.md § Architecture Change Process](08-CONTRIBUTING.md#architecture-change-process) |
| Dependencies | Per [08-CONTRIBUTING.md § Dependency Management](08-CONTRIBUTING.md#dependency-management) |
| Architectural Changes | Require an ADR per [07-DECISIONS.md § ADR Philosophy](07-DECISIONS.md#adr-philosophy) before implementation |
| Third-Party Services | Evaluated against [09-SECURITY.md § Vulnerability Management](09-SECURITY.md#vulnerability-management) and [02-ARCHITECTURE.md § Integration Architecture](02-ARCHITECTURE.md#integration-architecture)'s provider-agnostic-interface requirement before integration begins |

Every evaluation above ultimately applies the same [05-CLAUDE.md § Decision Framework](05-CLAUDE.md#decision-framework) dimensions (Maintainability, Performance, Security, Complexity, DX, Scalability, Cost, Future Evolution) — this table exists to route the decision to the right *process*, not to re-derive the *criteria*.

---

## Release Gates

> Aggregates the release-readiness bar already defined elsewhere — this is the single pre-release checklist a Release Manager walks, per [08-CONTRIBUTING.md § Release Responsibilities](08-CONTRIBUTING.md#release-responsibilities).

- [ ] **Architecture** — no unresolved Bounded Context violation, per [02-ARCHITECTURE.md](02-ARCHITECTURE.md)
- [ ] **Business Rules** — all touched Rule IDs have passing tests, per [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md)
- [ ] **Security** — [09-SECURITY.md § Security Checklists — Release Checklist](09-SECURITY.md#security-checklists) passes
- [ ] **Performance** — [11-TESTING.md § Performance Testing](11-TESTING.md#performance-testing) success criteria met
- [ ] **Testing** — [11-TESTING.md § Release Readiness Checklist](11-TESTING.md#release-readiness-checklist) passes
- [ ] **Accessibility** — [12-DESIGN-SYSTEM.md § Accessibility Checklist](12-DESIGN-SYSTEM.md#accessibility-checklist) passes
- [ ] **Documentation** — [Documentation Synchronization](#documentation-synchronization) confirmed complete for every change in this release
- [ ] **Deployment** — [10-DEPLOYMENT.md § Deployment Checklist](10-DEPLOYMENT.md#deployment-checklist) passes
- [ ] **Monitoring** — dashboards/alerts live for every new critical path, per [10-DEPLOYMENT.md § Monitoring Strategy](10-DEPLOYMENT.md#monitoring-strategy)
- [ ] **Rollback Readiness** — [10-DEPLOYMENT.md § Rollback Checklist](10-DEPLOYMENT.md#rollback-checklist) confirmed

---

## AI Guardrails

> These extend [05-CLAUDE.md § Claude's Responsibilities — MUST NEVER](05-CLAUDE.md#claudes-responsibilities) specifically to vertical-slice execution. Claude Code must:

- Never invent a business rule — a gap is flagged and proposed as a [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) addition, never assumed.
- Never bypass documented architecture — a [Vertical Slice](#vertical-slice-development) layer is never skipped "to save time."
- Never duplicate existing logic — `packages/*` is checked before writing new business logic, validation, or types.
- Prefer modifying existing modules over creating new ones, when the existing module's Bounded Context already owns the concept.
- Prefer shared packages over app-local implementations, per [Engineering Principles § Shared Packages First](#engineering-principles).
- Keep implementations modular — one Bounded Context, one module; no God Objects per [14-CODING-STANDARDS.md § Anti-Patterns](14-CODING-STANDARDS.md#anti-patterns).
- Keep pull requests small — one vertical-slice layer, or one small feature, per PR.
- Explain major architectural recommendations before implementing them — per [05-CLAUDE.md § Decision Framework](05-CLAUDE.md#decision-framework), a recommendation is stated with its reasoning, not silently acted on.

---

## Risk Management

| Category | Risk | Mitigation |
|---|---|---|
| Technical | A vertical slice is implemented out of order (e.g., API built before Business Rules are confirmed) | [Vertical Slice Development](#vertical-slice-development)'s fixed layer order is enforced in [Human Review Workflow](#human-review-workflow) |
| Architecture Drift | A Bounded Context boundary is crossed under deadline pressure | [Feature Completion Checklist](#feature-completion-checklist)'s Architecture item blocks completion until resolved |
| Scope Creep | A feature grows beyond its traced Rule ID/Roadmap task mid-implementation | [Implementation Philosophy § Complete One Module Before Starting Another](#implementation-philosophy) and small-PR discipline in [AI Guardrails](#ai-guardrails) |
| Dependency Risks | [Module Implementation Order](#module-implementation-order) is skipped or reordered without justification | The dependency table's WHY column is the standing justification; a deviation requires [Change Management](#change-management) review |
| Security Risks | A vertical slice reaches "done" without its Security layer completed | [Feature Completion Checklist](#feature-completion-checklist) makes Security a non-optional, explicit gate |
| Performance Risks | A critical-path feature ships without a performance budget check | [Release Gates](#release-gates)'s Performance item blocks release |
| Operational Risks | A feature ships with no monitoring, becoming an invisible failure mode | [Vertical Slice Development](#vertical-slice-development)'s Monitoring layer is part of "done," not a follow-up |

---

## Continuous Improvement

This playbook evolves the same way every other approved document does: additively, through the same rigor that produced it. As the engineering team grows past [06-ROADMAP.md § Resource Planning](06-ROADMAP.md#resource-planning)'s Small Team stage, [Module Implementation Order](#module-implementation-order) work may parallelize across owners — this playbook is revisited at that point to define how parallel vertical slices avoid colliding on shared packages. As Mobile matures (per [06-ROADMAP.md § Phase 6](06-ROADMAP.md#phase-6--mobile-application-maturity)), the [Vertical Slice Development](#vertical-slice-development) layer order gains an explicit Mobile-parity check before "done." As the platform scales across cities (per [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy)), [Module Implementation Order](#module-implementation-order) gains new entries for Market/Region-scoped capability. As the platform evolves toward enterprise capabilities (Phase 8's Partner/Public APIs), new module entries are appended to this order following the same WHY-justified pattern — never inserted without it.

---

## Appendices

### Module Dependency Matrix

| Module | Depends On |
|---|---|
| Identity | — |
| Merchant | Identity |
| Store | Merchant |
| Catalog | Store |
| Inventory | Catalog |
| Customer | Identity |
| Orders | Catalog, Inventory, Customer |
| Payments | Orders |
| Delivery | Orders, Payments |
| Notifications | Orders, Payments, Delivery |
| Reports | Orders, Payments, Inventory |
| Analytics | Reports |
| Warehouse | Inventory |
| POS | Inventory, Orders |
| AI | Orders, Payments, Inventory (mature dataset) |
| Public APIs | Full internal API surface stable |
| Future Integrations | Whatever specific need triggers them |

### Recommended Implementation Sequence Diagram

```mermaid
flowchart LR
    Identity --> Merchant --> Store --> Catalog --> Inventory --> Customer --> Orders --> Payments --> Delivery --> Notifications --> Reports --> Analytics
    Inventory --> Warehouse
    Inventory --> POS
    Orders --> POS
    Analytics --> AI --> PublicAPIs[Public APIs] --> FutureIntegrations[Future Integrations]
```

### Review Workflow Diagram

```mermaid
sequenceDiagram
    participant C as Contributor / Claude Code
    participant AR as Architecture Reviewer
    participant CR as Code Reviewer
    participant SR as Security Reviewer
    participant RM as Release Manager
    C->>AR: Vertical slice layer proposed
    AR-->>C: Boundary/ADR check passed
    C->>CR: PR opened
    CR-->>C: Code Review Checklist applied
    C->>SR: Security-relevant change flagged
    SR-->>C: Security Checklist applied
    CR->>RM: Approved, merged
    RM->>RM: Release Gates confirmed
```

### Definition of Ready

Per [11-TESTING.md § Definition of Ready](11-TESTING.md#definition-of-ready) and [14-CODING-STANDARDS.md § Definition of Ready](14-CODING-STANDARDS.md#definition-of-ready) — this playbook adds only: the task's position in [Module Implementation Order](#module-implementation-order) is confirmed before work begins.

### Definition of Done

Per [Feature Completion Checklist](#feature-completion-checklist) in full — this is the authoritative, all-layers Definition of Done for a vertical slice specifically.

### Engineering Quality Scorecard

| Dimension | Measured Via |
|---|---|
| Rule Traceability | % of shipped Domain logic with a cited Rule ID |
| Test Coverage (qualitative) | % of Rule IDs with Normal + Exception Flow tests, per [11-TESTING.md § Testing Metrics](11-TESTING.md#testing-metrics) |
| Defect Escape Rate | Per [11-TESTING.md § Testing Metrics](11-TESTING.md#testing-metrics) |
| Architecture Compliance | Count of Bounded Context boundary violations caught in review vs. escaped to Production |
| Documentation Currency | Count of [Documentation Synchronization](#documentation-synchronization) misses caught in review |

### Architecture Compliance Checklist

- [ ] No direct cross-Bounded-Context Domain import
- [ ] No direct cross-schema database query
- [ ] Every cross-module effect uses a Domain/Integration Event or a defined Application Service interface
- [ ] No new top-level directory without [Change Management](#change-management) review

### Feature Readiness Checklist

- [ ] Vertical slice complete per [Vertical Slice Development](#vertical-slice-development)
- [ ] [Feature Completion Checklist](#feature-completion-checklist) fully satisfied
- [ ] Positioned correctly per [Module Implementation Order](#module-implementation-order)

### AI Implementation Checklist

- [ ] [AI-Assisted Development Workflow](#ai-assisted-development-workflow) followed
- [ ] [AI Guardrails](#ai-guardrails) respected
- [ ] Ambiguity surfaced, not silently resolved

### Human Reviewer Checklist

- [ ] [Human Review Workflow](#human-review-workflow) categories applied as relevant to the change
- [ ] [Release Gates](#release-gates) confirmed before sign-off on a release-bound change
