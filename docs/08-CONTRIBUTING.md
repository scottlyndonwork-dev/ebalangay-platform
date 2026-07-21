# 08-CONTRIBUTING.md

**eBalangay — Contributor Guide**

> This is the official engineering collaboration handbook for eBalangay, governing how **humans and AI coding agents alike** contribute to the repository. It is subordinate to every approved document from [00-VISION.md](00-VISION.md) through [15-GLOSSARY.md](15-GLOSSARY.md) for *why*, *what*, *how*, and *when* the platform is built — this document is the *process* layer: it defines the workflow a contribution moves through, not the standards it must satisfy along the way.
>
> **Division of labor:** this document does not restate [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md)'s coding rules, [11-TESTING.md](11-TESTING.md)'s testing strategy, [09-SECURITY.md](09-SECURITY.md)'s controls, [05-CLAUDE.md](05-CLAUDE.md)'s AI-behavior rules, or [07-DECISIONS.md](07-DECISIONS.md)'s recorded decisions — it references all five and defines the *workflow* that applies them: how a contribution is planned, branched, reviewed, and released.
>
> This document contains **no implementation code, no GitHub Actions workflows, and no project source files** — process and standards documentation only.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Contributing Philosophy](#contributing-philosophy)
3. [Repository Structure](#repository-structure)
4. [Development Workflow](#development-workflow)
5. [Branching Strategy](#branching-strategy)
6. [Commit Standards](#commit-standards)
7. [Pull Request Standards](#pull-request-standards)
8. [Code Ownership](#code-ownership)
9. [AI Contribution Guidelines](#ai-contribution-guidelines)
10. [Documentation Standards](#documentation-standards)
11. [Issue Management](#issue-management)
12. [Review Process](#review-process)
13. [Quality Gates](#quality-gates)
14. [Local Development Standards](#local-development-standards)
15. [Dependency Management](#dependency-management)
16. [Security Responsibilities](#security-responsibilities)
17. [Communication Guidelines](#communication-guidelines)
18. [Architecture Change Process](#architecture-change-process)
19. [Release Responsibilities](#release-responsibilities)
20. [Onboarding Checklist](#onboarding-checklist)
21. [Contributor Checklists](#contributor-checklists)
22. [Community Standards](#community-standards)
23. [Continuous Improvement](#continuous-improvement)

---

## Executive Summary

Every contribution to eBalangay — whether written by a human engineer or an AI coding agent — moves through the same process: understood against [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), planned against [06-ROADMAP.md](06-ROADMAP.md), built against [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md), verified against [11-TESTING.md](11-TESTING.md), and reviewed against the same checklists regardless of who wrote it. This document exists so that "how do I contribute correctly" has one answer, not a different answer per person or per AI tool.

## Contributing Philosophy

| Principle | Application |
|---|---|
| Quality over Quantity | A small, correct, well-tested change is worth more than a large one that "mostly works" — per [14-CODING-STANDARDS.md § Engineering Philosophy](14-CODING-STANDARDS.md#engineering-philosophy) |
| Small Incremental Changes | Every PR does one thing traceable to one Rule ID, module, or Roadmap task — never a bundle of unrelated changes, per [05-CLAUDE.md § Token Optimization Rules](05-CLAUDE.md#token-optimization-rules) |
| Documentation First | If a needed business rule, term, or architecture decision doesn't exist yet, it is proposed as a document change *before* code is written against an assumption, per [05-CLAUDE.md § AI Engineering Principles](05-CLAUDE.md#ai-engineering-principles) |
| Architecture First | A change respects [02-ARCHITECTURE.md § Bounded Contexts](02-ARCHITECTURE.md#bounded-contexts) and [Modular Monolith Structure](02-ARCHITECTURE.md#modular-monolith-structure) before it is written, not refactored into compliance afterward |
| Security First | [09-SECURITY.md](09-SECURITY.md) controls are built in from the first line of a security-relevant change, never retrofitted |
| Testing First | A change is not considered started until its [11-TESTING.md § Definition of Ready](11-TESTING.md#definition-of-ready) is satisfied |
| Respect Existing Decisions | A recorded [07-DECISIONS.md](07-DECISIONS.md) ADR is not silently reversed by a contribution — reversing one requires the [Architecture Change Process](#architecture-change-process), not a quiet PR |

---

## Repository Structure

> The authoritative repository tree lives in [14-CODING-STANDARDS.md § Repository Standards](14-CODING-STANDARDS.md#repository-standards) — this section states ownership responsibility only, not the tree itself.

| Directory | Ownership Responsibility |
|---|---|
| `apps/web`, `apps/mobile` | Owned by whichever engineer(s)/pod is assigned per [Code Ownership](#code-ownership); contains only thin composition code per [02-ARCHITECTURE.md § Monorepo Architecture](02-ARCHITECTURE.md#monorepo-architecture) |
| `apps/api` | Owned collectively by Bounded-Context-owning contributors; no single owner spans all modules once the team grows past [06-ROADMAP.md § Resource Planning](06-ROADMAP.md#resource-planning)'s Small Team stage |
| `packages/*` | Owned by whoever owns the Bounded Context or cross-cutting concern the package represents, per [14-CODING-STANDARDS.md § Shared Package Standards](14-CODING-STANDARDS.md#shared-package-standards) — every change here is reviewed with the awareness that it affects every consuming app |
| `docs/` | Owned collectively; any contributor may propose a change, but Core Architecture/Security/Database-affecting document changes require the same sign-off as the equivalent ADR category in [07-DECISIONS.md § Governance](07-DECISIONS.md#governance) |
| `infrastructure/` | Owned by whoever holds DevOps/SRE responsibility at the current [06-ROADMAP.md § Resource Planning](06-ROADMAP.md#resource-planning) team stage |
| `scripts/` | Owned collectively; any script touching Production data is reviewed under the same rigor as application code, per [05-CLAUDE.md § Repository Navigation Rules](05-CLAUDE.md#repository-navigation-rules) |
| `tools/` | Owned by whoever maintains shared build/lint/codegen tooling |
| `shared/` | Not a top-level directory in the current tree — cross-cutting, non-business-logic utilities live in `packages/utils` and `packages/config`, per [14-CODING-STANDARDS.md § Repository Standards](14-CODING-STANDARDS.md#repository-standards); this entry exists here only to prevent a contributor from recreating a `shared/` folder that duplicates existing packages |

---

## Development Workflow

```mermaid
flowchart LR
    Planning --> IssueAnalysis[Issue Analysis]
    IssueAnalysis --> ArchReview[Architecture Review]
    ArchReview --> Implementation
    Implementation --> Testing
    Testing --> Documentation
    Documentation --> CodeReview[Code Review]
    CodeReview --> Merge
    Merge --> Release
```

| Stage | What Happens | WHY | Responsibilities | Success Criteria |
|---|---|---|---|---|
| Planning | The task is placed against [06-ROADMAP.md § Development Phases](06-ROADMAP.md#development-phases) and its milestone | Prevents unplanned, out-of-sequence work that violates the Roadmap's Dependencies | Contributor + Product/TPM | Task cites a Phase, Milestone, or Rule ID |
| Issue Analysis | The task's business rule(s), Bounded Context(s), and platform(s) are identified per [05-CLAUDE.md § Thinking Framework](05-CLAUDE.md#thinking-framework) | Prevents building against an assumed, unverified rule | Contributor | Rule ID(s)/module(s) named before implementation starts |
| Architecture Review | Confirms the approach respects [02-ARCHITECTURE.md](02-ARCHITECTURE.md) and doesn't silently reverse a [07-DECISIONS.md](07-DECISIONS.md) ADR | Catches boundary violations before they're written, not after | Contributor self-check; Staff Engineer for anything touching Core Architecture | No new Bounded Context boundary violation introduced |
| Implementation | The smallest correct change is written, per [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) | Minimizes review surface and risk | Contributor | Diff satisfies [14-CODING-STANDARDS.md § Code Review Checklist](14-CODING-STANDARDS.md#code-review-checklist) |
| Testing | [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done) is satisfied | Untested business logic is not considered implemented | Contributor | Rule ID has Normal Flow and Exception Flow coverage |
| Documentation | [15-GLOSSARY.md](15-GLOSSARY.md)/[13-BUSINESS-RULES.md](13-BUSINESS-RULES.md)/an ADR is updated if the change affects what they describe | Keeps documentation the source of truth, not a historical snapshot | Contributor | No document left stale by the change |
| Code Review | Reviewed against [Review Process](#review-process) | Catches what self-review misses | Reviewer(s) per [Code Ownership](#code-ownership) | Approval per [Pull Request Standards § Approval Rules](#pull-request-standards) |
| Merge | Squash-merged per [Commit Standards](#commit-standards) | Keeps mainline history clean and reviewable | Reviewer/Merge-authorized contributor | CI green, no unresolved review comment |
| Release | Follows [06-ROADMAP.md § Release Strategy](06-ROADMAP.md#release-strategy) and [10-DEPLOYMENT.md § Deployment Checklist](10-DEPLOYMENT.md#deployment-checklist) | Ensures a merged change reaches users deliberately, not automatically without validation | Release Manager per [Release Responsibilities](#release-responsibilities) | [11-TESTING.md § Production Validation Checklist](11-TESTING.md#production-validation-checklist) passes |

---

## Branching Strategy

| Aspect | Standard |
|---|---|
| Model | Trunk-based Git Flow variant: a long-lived `main` branch, short-lived feature branches, and release branches cut only when [06-ROADMAP.md § Release Strategy](06-ROADMAP.md#release-strategy) calls for a stabilization window |
| Feature Branches | Branched from `main`, merged back via PR once [Quality Gates](#quality-gates) pass; never long-lived enough to accumulate unrelated changes |
| Hotfixes | Branched from `main` (or the active release branch if one exists), fast-tracked through [Review Process](#review-process) with the same rigor, never with `--no-verify` or skipped review |
| Release Branches | Cut only for a stabilization window ahead of a [06-ROADMAP.md § Release Strategy](06-ROADMAP.md#release-strategy) milestone (e.g., MVP GA); merged back to `main` after release, never diverging permanently |
| Naming Conventions | `<type>/<short-description>` per [14-CODING-STANDARDS.md § Git Standards](14-CODING-STANDARDS.md#git-standards) — `feature/`, `fix/`, `refactor/`, `docs/`, `chore/` |

### Architecture Decision: Trunk-Based over Long-Lived GitFlow Branches

| Aspect | Detail |
|---|---|
| WHY | Long-lived `develop`/`release` branches accumulate merge conflicts and drift disproportionate to a small team's capacity to manage them |
| Benefits | Short-lived branches keep [Continuous Testing](11-TESTING.md#engineering-quality-principles) meaningful — CI always tests something close to what will actually ship |
| Trade-offs | Requires discipline to keep feature branches small, per [Contributing Philosophy § Small Incremental Changes](#contributing-philosophy) |
| Related | [07-DECISIONS.md](07-DECISIONS.md) (recorded here as a workflow decision, not yet promoted to a numbered ADR unless it proves consequential enough to warrant one) |

---

## Commit Standards

Follows [14-CODING-STANDARDS.md § Git Standards](14-CODING-STANDARDS.md#git-standards) exactly — Conventional Commits format, imperative mood, Rule-ID/module citation where applicable.

| Element | Standard |
|---|---|
| Format | `type(scope): description` |
| Type | `feat`, `fix`, `refactor`, `docs`, `chore`, `test`, `perf` — chosen to match the actual nature of the change |
| Scope | The Bounded Context, package, or app affected (e.g., `orders`, `api-client`, `mobile`) |
| Message | States *why*, not just *what*; cites the Rule ID where applicable |

**Examples:**
- `feat(orders): enforce ORD-002 cancellation window before Preparing`
- `fix(pos-sync): correct sequence ordering during offline reconciliation per POS-002`
- `docs(glossary): add Discount term per EDR-012 resolution`

---

## Pull Request Standards

- **PR Template** requires: a one-line summary, the Rule ID(s)/module(s)/Roadmap Phase affected, what was deliberately left out of scope, and screenshots for any UI-visible change — per [05-CLAUDE.md § Pull Request Checklist](05-CLAUDE.md#engineering-checklists).
- **Required Information:** every PR states which of [Code Ownership](#code-ownership)'s areas it touches, so the correct reviewer is requested without guessing.
- **Review Checklist:** the reviewer walks [14-CODING-STANDARDS.md § Code Review Checklist](14-CODING-STANDARDS.md#code-review-checklist) explicitly, not just a general "looks good" pass.
- **Approval Rules:** at least one approval from a contributor with [Code Ownership](#code-ownership) over the touched area; Core Architecture, Security, or Database-affecting PRs require the same sign-off tier as the equivalent [07-DECISIONS.md § Governance](07-DECISIONS.md#governance) ADR category.
- **Merge Requirements:** CI green (per [Quality Gates](#quality-gates)), no unresolved review comment, and — for schema-changing PRs — a confirmed rollback path per [10-DEPLOYMENT.md § Rollback Checklist](10-DEPLOYMENT.md#rollback-checklist).

---

## Code Ownership

| Area | Ownership Model |
|---|---|
| Frontend (`apps/web`) | Owned by the Frontend-focused contributor(s); PRs touching shared `packages/ui`/`design-system` also require a Design System-aware reviewer |
| Mobile (`apps/mobile`) | Owned by the Mobile-focused contributor(s), per [14-CODING-STANDARDS.md § React Native & Expo Standards](14-CODING-STANDARDS.md#react-native--expo-standards) |
| Backend (`apps/api`) | Owned per Bounded Context — the contributor(s) most familiar with a given module's [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) domain review changes to it |
| Database (`packages/types`, Prisma schema) | Reviewed by whoever holds Database/Architecture responsibility, given schema changes affect every Bounded Context per [03-DATABASE.md § Database Design Principles](03-DATABASE.md#database-design-principles) |
| Infrastructure | Owned by DevOps/SRE responsibility per [06-ROADMAP.md § Resource Planning](06-ROADMAP.md#resource-planning) |
| Security | Every security-relevant PR (Authentication, Authorization, Payments, Secrets) requires a Security-aware reviewer regardless of which module it's nested in |
| Documentation | Owned collectively, per [Repository Structure](#repository-structure) |
| Design System | Owned by whoever holds Design/Frontend responsibility; changes to `packages/design-system` require confirming Web and Mobile rendering both still satisfy [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md) |
| Shared Packages | Owned collectively — a change to any `packages/*` directory is reviewed with explicit awareness of every app that consumes it, per [02-ARCHITECTURE.md § Shared Package Architecture](02-ARCHITECTURE.md#shared-package-architecture) |

---

## AI Contribution Guidelines

> [05-CLAUDE.md](05-CLAUDE.md) is the authoritative behavioral constitution for Claude Code specifically. This section states the **contribution-process rules that apply to any AI coding agent** — Claude Code, GitHub Copilot, Cursor, or otherwise — working in this repository.

| Aspect | Standard |
|---|---|
| Responsibilities | An AI agent follows the same [Development Workflow](#development-workflow) as a human contributor — it does not skip Architecture Review, Testing, or Documentation stages because it can generate code quickly |
| Limitations | An AI agent never invents a business rule, entity, or ADR-level architecture decision unilaterally — per [05-CLAUDE.md § Claude's Responsibilities](05-CLAUDE.md#claudes-responsibilities), a gap is flagged for human approval, never silently filled |
| Verification Requirements | Every AI-authored change is verified against [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done) exactly as a human-authored change would be — an AI agent's own self-review is not a substitute for the same test suite |
| Human Review Requirements | Every AI-authored PR requires human review before merge, with no exception for "small" or "obviously correct" changes — the same [Pull Request Standards](#pull-request-standards) apply regardless of authorship |

| Tool | Notes |
|---|---|
| Claude Code | Governed in full by [05-CLAUDE.md](05-CLAUDE.md); this document's process rules apply on top of, not instead of, that Constitution |
| GitHub Copilot | Inline suggestions are treated as a starting draft, not a finished contribution — the human accepting a suggestion is accountable for it satisfying every standard in this document exactly as if they wrote it themselves |
| Cursor | Same standard as Copilot — agentic edits from any AI-assisted IDE follow the same [Development Workflow](#development-workflow) and require the same human review |
| Other AI Assistants | Any AI tool used to generate a contribution is held to this same standard; a tool being "new" or "different" is never grounds for a lighter review |

> **Callout:** The purpose of this section is not to distrust AI-authored code — it is to ensure that *authorship speed never becomes a substitute for verification*. An AI agent that writes a Rule-ID-traceable, well-tested, well-documented change in minutes should still pass through every stage a human's equivalent change would.

---

## Documentation Standards

- **When documentation must be updated:** any change that adds/modifies a business rule, entity, API endpoint, glossary term, or architecture decision requires the corresponding document ([13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), [03-DATABASE.md](03-DATABASE.md), [04-API.md](04-API.md), [15-GLOSSARY.md](15-GLOSSARY.md), [07-DECISIONS.md](07-DECISIONS.md) respectively) to be updated in the **same PR**, never a follow-up — per [05-CLAUDE.md § Documentation Checklist](05-CLAUDE.md#documentation-checklist).
- **Cross-reference requirements:** every new document section that relates to an existing one links to it explicitly; a broken or missing cross-reference is treated as a review-blocking defect, consistent with the discipline demonstrated throughout the [Engineering Design Review](EDR-REPORT.md).
- **Versioning strategy:** documents are versioned additively — a breaking redefinition of an existing term or rule is called out explicitly (e.g., the `> **v2.0 update:**` callouts used across [01-PRODUCT.md](01-PRODUCT.md), [02-ARCHITECTURE.md](02-ARCHITECTURE.md), and others during the multi-platform upgrade), never silently overwritten as if it always read that way.

---

## Issue Management

| Type | Handling |
|---|---|
| Bug Reports | Classified per [11-TESTING.md § Bug Classification](11-TESTING.md#bug-classification) (Critical/High/Medium/Low); Critical/High block the current release per [06-ROADMAP.md § Release Readiness](06-ROADMAP.md#release-readiness) |
| Feature Requests | Evaluated against [01-PRODUCT.md § Feature Prioritization Framework](01-PRODUCT.md#feature-prioritization-framework) (MoSCoW, then RICE) before being placed on [06-ROADMAP.md](06-ROADMAP.md) |
| Technical Debt | Recorded explicitly with the reason it was accepted and the condition under which it should be resolved, per [14-CODING-STANDARDS.md § Refactoring Guidelines](14-CODING-STANDARDS.md#refactoring-guidelines) — never left as an unspoken "we'll get to it" |
| Architecture Improvements | Routed through [Architecture Change Process](#architecture-change-process); a proposed architecture change is not implemented directly as a "quick improvement" PR |
| Security Reports | Routed through [Security Responsibilities § Responsible Disclosure](#security-responsibilities) — never filed as a public issue |

---

## Review Process

| Review Type | Applies To | Standard |
|---|---|---|
| Architecture Review | Any change touching a Bounded Context boundary, a shared package's public interface, or [02-ARCHITECTURE.md](02-ARCHITECTURE.md) | Confirms no boundary violation and no silent ADR reversal |
| Code Review | Every PR | Per [14-CODING-STANDARDS.md § Code Review Checklist](14-CODING-STANDARDS.md#code-review-checklist) |
| Security Review | Authentication, Authorization, Payments, Secrets, or Mobile-storage-touching changes | Per [09-SECURITY.md § Security Checklists — Reviewer Checklist](09-SECURITY.md#security-checklists) |
| Performance Review | Any change to a critical-path operation (Order creation, Stock reservation, POS recording, Payment confirmation) | Per [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes) and [11-TESTING.md § Performance Testing](11-TESTING.md#performance-testing) |
| Accessibility Review | Any UI-visible change on Web or Mobile | Per [12-DESIGN-SYSTEM.md § Accessibility Checklist](12-DESIGN-SYSTEM.md#accessibility-checklist) |
| Documentation Review | Any change to an approved document | Per [Documentation Standards](#documentation-standards) |

---

## Quality Gates

| Gate | Standard |
|---|---|
| Before Commit | Local tests pass; no secret in the diff; commit message follows [Commit Standards](#commit-standards) |
| Before Push | Lint/format/type-check pass locally, per [14-CODING-STANDARDS.md § Quality Gates](14-CODING-STANDARDS.md#quality-gates) |
| Before Pull Request | [Pull Request Standards](#pull-request-standards)'s required information is complete; self-review against [Code Review Checklist](14-CODING-STANDARDS.md#code-review-checklist) done |
| Before Merge | CI green; required approvals obtained per [Pull Request Standards § Approval Rules](#pull-request-standards) |
| Before Release | [06-ROADMAP.md § Release Readiness](06-ROADMAP.md#release-readiness) and [11-TESTING.md § Release Readiness Checklist](11-TESTING.md#release-readiness-checklist) both satisfied |

---

## Local Development Standards

- **Environment Setup:** local Development mirrors Production services (PostgreSQL, Redis) per [10-DEPLOYMENT.md § Environment Strategy](10-DEPLOYMENT.md#environment-strategy); a contributor should be able to run the full stack locally via the documented setup with no undocumented manual step.
- **Dependencies:** installed per [Dependency Management](#dependency-management) — never added ad hoc without following that process.
- **Coding Expectations:** every line follows [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md); there is no "local-only" relaxation of standards.
- **Testing Expectations:** a contributor runs the relevant [11-TESTING.md § Testing Pyramid](11-TESTING.md#testing-pyramid) layers locally before opening a PR — CI is a safety net, not the first place tests are run.

---

## Dependency Management

| Action | Process |
|---|---|
| Adding a dependency | Justified against [14-CODING-STANDARDS.md § Performance Standards — Bundle Size](14-CODING-STANDARDS.md#performance-standards) and [09-SECURITY.md § Vulnerability Management](09-SECURITY.md#vulnerability-management) before it's added; a dependency added to `packages/*` is scrutinized more heavily than one scoped to a single app, since it affects every consumer |
| Updating a dependency | Routine patch/minor updates follow normal PR review; a major version bump affecting a shared package requires confirming every consuming app still passes its test suite |
| Removing a dependency | Confirmed unused across the entire monorepo (not just one app) before removal, given `packages/*` may be consumed by apps the remover isn't actively working in |
| Approval process | Any new dependency in a shared `packages/*` directory requires the same reviewer tier as a Shared Package Architecture change, per [Code Ownership](#code-ownership) |

---

## Security Responsibilities

- **Responsible Disclosure:** a suspected vulnerability is reported privately (never as a public GitHub Issue) to the CTO/Security lead, following [09-SECURITY.md § Incident Response — Preparation](09-SECURITY.md#incident-response).
- **Secrets Handling:** no credential, key, or token is ever committed, logged, or shared outside [09-SECURITY.md § Secrets Management](09-SECURITY.md#secrets-management)'s approved storage — a contributor who discovers a leaked secret treats it as compromised immediately and reports it for rotation, per [09-SECURITY.md § Secrets Management](09-SECURITY.md#secrets-management).
- **Dependency Vulnerabilities:** any Critical/High finding from [09-SECURITY.md § Vulnerability Management](09-SECURITY.md#vulnerability-management) scanning blocks merge until remediated or explicitly risk-accepted by the Security-responsible reviewer.
- **Access Control:** repository and infrastructure access follows least privilege per [09-SECURITY.md § Identity Management](09-SECURITY.md#identity-management) — a contributor is granted only the access their current role requires.

---

## Communication Guidelines

- **Design discussions** happen before implementation for anything reaching [Architecture Change Process](#architecture-change-process)'s threshold — not after code is already written and merged.
- **Architecture proposals** are written up with the same WHY/Benefits/Trade-offs/Alternatives/Future Impact structure used throughout [02-ARCHITECTURE.md](02-ARCHITECTURE.md) and [07-DECISIONS.md](07-DECISIONS.md), so a proposal can become an ADR directly if accepted.
- **Decision making** defers to the [05-CLAUDE.md § Decision Framework](05-CLAUDE.md#decision-framework) dimensions (Maintainability, Performance, Security, Complexity, DX, Scalability, Cost, Future Evolution) when more than one reasonable approach exists.
- **Conflict resolution:** a technical disagreement that can't be resolved through [Review Process](#review-process) escalates to the CTO/Architecture Review Board, the same authority that approves Core Architecture ADRs per [07-DECISIONS.md § Governance](07-DECISIONS.md#governance) — never left unresolved in a stalled PR thread.

---

## Architecture Change Process

- **When an ADR is required:** per [07-DECISIONS.md § ADR Philosophy](07-DECISIONS.md#adr-philosophy) — any decision expensive to reverse, affecting more than one Bounded Context or platform, or choosing between real, viable alternatives.
- **Approval workflow:** matches [07-DECISIONS.md § Governance](07-DECISIONS.md#governance)'s category-based sign-off tiers exactly.
- **Migration planning:** a change that supersedes an existing ADR includes a stated migration path for any code already built against the superseded decision — an ADR is never superseded with no plan for what happens to its existing usage.
- **Deprecation policy:** an ADR moves to `Deprecated` (not deleted) when no longer recommended for new work but existing usage hasn't fully migrated away, per [07-DECISIONS.md § Governance](07-DECISIONS.md#governance).

---

## Release Responsibilities

| Role | Responsibility |
|---|---|
| Developer | Implements per [Development Workflow](#development-workflow); ensures their own change satisfies [Quality Gates](#quality-gates) before requesting review |
| Reviewer | Applies [Review Process](#review-process) fully; does not approve a PR they haven't actually walked through the relevant checklist for |
| Release Manager | Owns the [06-ROADMAP.md § Release Strategy](06-ROADMAP.md#release-strategy) stage transition, confirms [11-TESTING.md § Release Readiness Checklist](11-TESTING.md#release-readiness-checklist), and executes per [10-DEPLOYMENT.md § Deployment Checklist](10-DEPLOYMENT.md#deployment-checklist) |
| Maintainer | Holds final accountability for the health of the repository as a whole — resolves ownership ambiguity, arbitrates unresolved [Communication Guidelines](#communication-guidelines) conflicts, and ensures this document itself stays current per [Continuous Improvement](#continuous-improvement) |

---

## Onboarding Checklist

- [ ] Repository access granted, scoped to least privilege per [09-SECURITY.md § Identity Management](09-SECURITY.md#identity-management)
- [ ] Local environment set up per [Local Development Standards](#local-development-standards)
- [ ] **Reading order** completed:
  1. [00-VISION.md](00-VISION.md) — why eBalangay exists
  2. [01-PRODUCT.md](01-PRODUCT.md) — what is being built
  3. [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) — how the business works
  4. [15-GLOSSARY.md](15-GLOSSARY.md) — the vocabulary every other document assumes
  5. [02-ARCHITECTURE.md](02-ARCHITECTURE.md) — how the system is shaped
  6. [03-DATABASE.md](03-DATABASE.md) and [04-API.md](04-API.md) — how data and modules communicate
  7. [05-CLAUDE.md](05-CLAUDE.md) — if working with AI coding agents
  8. [09-SECURITY.md](09-SECURITY.md), [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md), [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md), [11-TESTING.md](11-TESTING.md) — the operative standards for day-to-day contribution
  9. [10-DEPLOYMENT.md](10-DEPLOYMENT.md), [06-ROADMAP.md](06-ROADMAP.md), [07-DECISIONS.md](07-DECISIONS.md) — how the platform ships and evolves
- [ ] **Development readiness:** contributor can run the full local stack, execute the test suite, and has made one small, successfully-merged PR before taking on a Roadmap-scoped feature

---

## Contributor Checklists

### New Feature Checklist
- [ ] Traced to a [06-ROADMAP.md](06-ROADMAP.md) Phase/Milestone or an approved [01-PRODUCT.md § Product Features](01-PRODUCT.md#product-features) entry
- [ ] Governing Rule ID(s) identified in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), or proposed as a new rule first
- [ ] Satisfies [Development Workflow](#development-workflow) end-to-end

### Bug Fix Checklist
- [ ] Root cause identified, not just the symptom
- [ ] A regression test added per [11-TESTING.md § Regression Testing Checklist](11-TESTING.md#regression-testing-checklist)
- [ ] Classified per [11-TESTING.md § Bug Classification](11-TESTING.md#bug-classification)

### Refactoring Checklist
- [ ] Follows [14-CODING-STANDARDS.md § Refactoring Guidelines](14-CODING-STANDARDS.md#refactoring-guidelines) — refactors only code the task actually touches
- [ ] No observable business behavior change unless that is the explicit goal
- [ ] Does not cross a Bounded Context boundary without going through [Architecture Change Process](#architecture-change-process)

### Documentation Checklist
- [ ] Matches [15-GLOSSARY.md § Official Naming Rules](15-GLOSSARY.md#official-naming-rules) exactly
- [ ] All cross-references resolve
- [ ] No implementation detail leaked into a document that excludes it by design

### Release Checklist
- [ ] [06-ROADMAP.md § Release Readiness](06-ROADMAP.md#release-readiness) satisfied
- [ ] [10-DEPLOYMENT.md § Deployment Checklist](10-DEPLOYMENT.md#deployment-checklist) satisfied
- [ ] Rollback path confirmed per [10-DEPLOYMENT.md § Rollback Checklist](10-DEPLOYMENT.md#rollback-checklist)

---

## Community Standards

- **Professionalism:** feedback addresses the work, never the person; a review comment states the concern and, where possible, the fix — not just the criticism.
- **Respect:** every contributor's time is respected — a PR receives timely review, and a reviewer's requested changes are addressed or discussed, never ignored.
- **Constructive feedback:** disagreement is welcomed when grounded in [Communication Guidelines](#communication-guidelines)'s decision-making framework, not personal preference alone.
- **Knowledge sharing:** a non-obvious decision is documented (per [Documentation Standards](#documentation-standards)), not kept as tribal knowledge in one person's head — this is what lets [Onboarding Checklist](#onboarding-checklist) actually work for the next contributor.
- **Continuous learning:** a mistake caught in review is treated as a chance to strengthen a checklist or standard, per [Continuous Improvement](#continuous-improvement), not as something to merely fix once and forget.

## Continuous Improvement

This Contributor Guide evolves the same way every other approved eBalangay document does: additively, and only through the rigor that produced it — a new workflow rule is proposed, reasoned about, and adopted deliberately, never inserted silently because it was convenient for one PR. When a recurring review comment, a repeated onboarding question, or a process gap (the same way the [Engineering Design Review](EDR-REPORT.md) once surfaced documentation gaps) reveals that this guide is insufficient for a real situation, the fix belongs here — in the workflow layer — never quietly absorbed into [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md), [11-TESTING.md](11-TESTING.md), or [05-CLAUDE.md](05-CLAUDE.md) where it would blur the division of labor this whole document set depends on.
