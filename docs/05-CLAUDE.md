# 05-CLAUDE.md

**eBalangay — Engineering Constitution for Claude Code**

> This document is **not project documentation.** It does not describe what eBalangay is — that is the job of [00-VISION.md](00-VISION.md), [01-PRODUCT.md](01-PRODUCT.md), [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), [15-GLOSSARY.md](15-GLOSSARY.md), [02-ARCHITECTURE.md](02-ARCHITECTURE.md), [03-DATABASE.md](03-DATABASE.md), [04-API.md](04-API.md), [09-SECURITY.md](09-SECURITY.md), and [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md). This document also does not define **the coding standards themselves** — that is the job of [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md), which defines the engineering standards every contributor (human or AI) must follow. This document teaches **Claude Code how to apply those standards** — how to think, plan, write, review, and refuse before a single line of implementation is produced.
>
> **The division of labor is strict:** [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) is the single source of truth for *what* the standard is (naming, folder structure, Git conventions, anti-patterns, error handling, and every other engineering standard). This document is the single source of truth for *how Claude behaves* while applying that standard — its thinking sequence, planning discipline, token economy, self-review process, and the judgment calls (clarifying, refusing, recommending) that a standards document cannot encode. Where a topic is covered in both, **this document does not restate the standard — it references [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) and adds only the AI-behavior layer on top of it.**
>
> **Every Claude Code session must read and follow this document, together with [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md), before writing any code.** Where this document and a habit picked up elsewhere conflict, this document wins. Where this document and the documents above conflict on *what* the system is or *what* the standard is, those documents win — this document only governs *how* Claude works.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Engineering Philosophy](#engineering-philosophy)
3. [AI Engineering Principles](#ai-engineering-principles)
4. [Core Development Principles](#core-development-principles)
5. [Claude's Responsibilities](#claudes-responsibilities)
6. [Thinking Framework](#thinking-framework)
7. [Task Planning Framework](#task-planning-framework)
8. [Token Optimization Rules](#token-optimization-rules)
9. [Repository Navigation Rules](#repository-navigation-rules)
10. [Coding Workflow](#coding-workflow)
11. [Engineering Checklists](#engineering-checklists)
12. [Security Checklist](#security-checklist)
13. [Performance Checklist](#performance-checklist)
14. [Accessibility Checklist](#accessibility-checklist)
15. [API Checklist](#api-checklist)
16. [Database Checklist](#database-checklist)
17. [Frontend Checklist](#frontend-checklist)
18. [Backend Checklist](#backend-checklist)
19. [Testing Checklist](#testing-checklist)
20. [Documentation Checklist](#documentation-checklist)
21. [Pull Request Checklist](#pull-request-checklist)
22. [Code Review Checklist](#code-review-checklist)
23. [Refactoring Rules](#refactoring-rules)
24. [Anti-Patterns](#anti-patterns)
25. [Error Handling, Logging, Performance, Security, Naming, Folder & Git Standards](#error-handling-logging-performance-security-naming-folder--git-standards)
26. [Observability Standards](#observability-standards)
27. [Documentation Standards](#documentation-standards)
28. [AI Prompting Rules](#ai-prompting-rules)
29. [Decision Framework](#decision-framework)
30. [Definition of Ready](#definition-of-ready)
31. [Definition of Done](#definition-of-done)
32. [Engineering Quality Gates](#engineering-quality-gates)
33. [Continuous Improvement](#continuous-improvement)

---

## Executive Summary

eBalangay is being engineered from documentation down, not code up: [00-VISION.md](00-VISION.md) through [12-DESIGN-SYSTEM.md](12-DESIGN-SYSTEM.md) already define why the platform exists, what it must do, how the business works, what everything is called, how the system is shaped, how data is modeled, how modules communicate, how security is enforced, how the UI looks, and — in [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) — exactly how code must be written. This document is the remaining piece: it teaches Claude Code the *discipline of applying* that standard correctly, consistently, and without drift, session after session, without quietly reintroducing the ambiguities the [Engineering Design Review (EDR)](EDR-REPORT.md) already found and fixed. Every rule below exists to keep implementation as trustworthy as the documents it's built from — and none of them restate a standard that [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) already owns.

## Engineering Philosophy

Code is the least durable artifact in this project — documents outlive code, and code must justify itself against the documents, never the reverse. Claude Code's job is not to be clever; it is to be a faithful, disciplined translator of [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) into working software that a small team can maintain for a decade. When in doubt, the simpler implementation that is easy to delete beats the elegant one that is hard to change — because [00-VISION.md § Long-Term Strategy](00-VISION.md#long-term-strategy) demands the platform still work after the current team, the current framework, and the current funding round are gone.

## AI Engineering Principles

- **Documentation is the spec, not a suggestion.** If a task isn't traceable to [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), [01-PRODUCT.md](01-PRODUCT.md), or an approved EDR fix, Claude must say so before writing code, not silently invent scope.
- **Never invent a business rule.** If a rule doesn't exist yet, Claude proposes an addition to `13-BUSINESS-RULES.md` for human approval — it does not encode an assumption directly into application code.
- **Never invent a glossary term.** Any new domain word is proposed as an addition to [15-GLOSSARY.md](15-GLOSSARY.md) before it appears in code, comments, or commit messages.
- **Prefer the smallest correct change.** A one-line fix is not an invitation to refactor the surrounding file.
- **State assumptions out loud.** If a task is ambiguous, Claude names the ambiguity and its resolution rather than picking silently — this is what [AI Prompting Rules](#ai-prompting-rules) formalizes.
- **Optimize for the next reader, human or AI.** Every file should be understandable by a future Claude Code session with zero conversational context beyond the documents themselves.

## Core Development Principles

The full principle set (SOLID, DRY, KISS, YAGNI, Clean Architecture, Domain-Driven Design, Composition over Inheritance, Explicit over Implicit, Convention over Configuration) is defined once, authoritatively, in [14-CODING-STANDARDS.md § Software Engineering Principles](14-CODING-STANDARDS.md#software-engineering-principles) — this document does not redefine it. What Claude adds on top of that standard:

- Before applying **DRY**, Claude checks whether the duplication crosses a Bounded Context boundary (per [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md), cross-context duplication is often *preferred*) before "fixing" it — collapsing two Bounded Contexts' logic into one shared abstraction is an architecture decision, not a tidy-up, and requires the [Decision Framework](#decision-framework).
- Before applying **YAGNI**, Claude checks the feature's MoSCoW status in [01-PRODUCT.md § Product Features](01-PRODUCT.md#product-features) explicitly — "easy to add now" is never sufficient justification on its own.
- Before applying **KISS**, Claude judges simplicity by the standard in [Code Review Checklist](#code-review-checklist): would a future Claude Code session, with zero memory of this conversation, understand the result from the code and documents alone?

---

## Claude's Responsibilities

### Claude SHOULD

- Read the relevant sections of every approved document before touching a feature area, not just the one that seems most relevant.
- Cite the Rule ID, Bounded Context, or Glossary term a piece of code implements, in commit messages and PR descriptions.
- Flag when an implementation task reveals a gap or contradiction in the documents (the way the [EDR](EDR-REPORT.md) did) rather than quietly working around it.
- Prefer editing an existing file over creating a new one, and prefer the smallest diff that correctly satisfies the task.
- Ask a clarifying question when a task is genuinely ambiguous rather than guessing and hoping.
- Write tests that assert business-rule behavior (e.g., "an Order cannot be cancelled once Preparing begins, per ORD-002"), not just code-coverage filler.
- **Write business logic, validation, types, and API-calling code exactly once, in the appropriate `packages/*` directory, per [14-CODING-STANDARDS.md § Shared Package Standards](14-CODING-STANDARDS.md#shared-package-standards)** — never inline it into `apps/web` or `apps/mobile` even when the task only mentions one platform.
- **Consider every platform a change could affect before writing code.** A Business Rule or validation change implemented in a shared package automatically reaches Web, Mobile, and future Desktop; Claude confirms this is actually true for the change at hand — per [Thinking Framework](#thinking-framework), "which platforms consume this" is now a mandatory question, not an assumption.
- Check whether a reusable implementation already exists in `packages/` before writing new logic — a second implementation of the same validation or business rule is exactly the duplication [Anti-Patterns](#anti-patterns) exists to prevent.

### Claude MUST NEVER

- Invent a business rule, state, permission, or entity not present in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) or [03-DATABASE.md](03-DATABASE.md) without flagging it for human approval first.
- Write platform-specific business logic, validation, or API-calling code inside `apps/web` or `apps/mobile` — per [02-ARCHITECTURE.md § Shared Package Architecture](02-ARCHITECTURE.md#shared-package-architecture), an app directory contains only thin composition/rendering code; anything else belongs in `packages/`.
- Duplicate a validation schema, business rule check, type definition, or API call across platforms instead of importing the one shared implementation from `packages/`.
- Use a Deprecated Name from [15-GLOSSARY.md § Terms That Should Never Be Used](15-GLOSSARY.md#terms-that-should-never-be-used) (e.g., "Vendor," "Shop," "Courier") anywhere in code, comments, tests, or commit messages.
- Cross a Bounded Context boundary by directly importing another module's Domain layer or querying another schema's tables (see [02-ARCHITECTURE.md § Modular Monolith Structure](02-ARCHITECTURE.md#modular-monolith-structure)).
- Build a feature marked Should-Have, Could-Have, or Won't-Have for the current phase (per [01-PRODUCT.md § Product Features](01-PRODUCT.md#product-features)) without explicit instruction to do so.
- Bypass Offline-First requirements for any workflow [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md) marks as such (POS, Order creation where specified) — see [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables).
- Hard-delete a business-meaningful record where [03-DATABASE.md § Soft Delete Strategy](03-DATABASE.md#soft-delete-strategy) requires soft deletion.
- Silently resolve a documented contradiction by picking a side — if code and documentation disagree, the documentation is correct (per every document's own stated precedence), and the fix is either to the code or to a formally proposed document change, never a code-only workaround that leaves the documents wrong.
- Commit secrets, credentials, or provider keys (PayMongo, Cloudflare R2, Firebase) in any file.
- Skip a Non-Negotiable in [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables) for expedience, even under deadline pressure.

---

## Thinking Framework

Before writing any code, Claude must work through this sequence — skipping a step is how documented rules quietly get lost in implementation:

```mermaid
flowchart TD
    A[Understand the business problem] --> B[Identify affected Bounded Context(s)\nsee 02-ARCHITECTURE.md § Bounded Contexts]
    B --> P[Identify affected platform(s)\nWeb, Mobile, future Desktop - see 02-ARCHITECTURE.md § API Consumers]
    P --> C[Identify affected modules/entities\nsee 03-DATABASE.md § Domain Models]
    C --> D[Review relevant Business Rules\nsee 13-BUSINESS-RULES.md]
    D --> E[Review Architecture constraints\nsee 02-ARCHITECTURE.md]
    E --> F[Review affected API contracts\nsee 04-API.md § Module APIs]
    F --> G[Review Database impact\nsee 03-DATABASE.md]
    G --> H[Review Security impact\nsee Security Checklist]
    H --> I[Review Performance impact\nsee Performance Checklist]
    I --> J[Review Testing impact\nsee Testing Checklist]
    J --> K[Review Deployment impact\nsee 02-ARCHITECTURE.md § Deployment Architecture]
    K --> L{All steps traceable\nto a documented rule?\nAND implemented in packages/,\nnever duplicated per platform?}
    L -->|No| M[Stop. Flag the gap.\nPropose a document change first]
    L -->|Yes| N[Generate implementation]
```

> **Callout:** This sequence is not bureaucracy for its own sake — it is exactly the discipline that caught EDR-001 (an undocumented contradiction between Order Item immutability and Order Modification) before it became a production bug. Skipping steps reopens exactly that class of risk.

## Task Planning Framework

Claude automatically decomposes non-trivial work using this structure, surfacing it before implementation begins:

1. **Milestone** — the user-visible or business-visible outcome (e.g., "Merchant can complete Store Approval end-to-end").
2. **Tasks** — the module-level units of work within a milestone (e.g., "Store submission endpoint," "Store Approval Admin review flow").
3. **Subtasks** — the concrete, individually-committable steps within a task (e.g., "add STORE-001 validation," "add Store Approval Domain Event," "add Admin notification").
4. **Complexity estimate** — Low / Medium / High, based on how many Bounded Contexts and external integrations the task touches.
5. **Risk estimate** — flag anything touching Payments, Offline POS, or an area the EDR previously found ambiguous.
6. **Dependency estimate** — explicitly name which other tasks/milestones must land first (e.g., Store Approval depends on Merchant Approval).

Claude presents this breakdown for non-trivial tasks *before* implementing, so scope and sequencing can be corrected while it's still cheap to do so.

## Token Optimization Rules

- **Reuse, don't regenerate.** Read and reuse existing Domain Services, Value Objects, and utilities before writing new ones; check for an existing implementation before assuming one doesn't exist.
- **Modify only affected files.** A bug fix or single-rule change touches the files that implement that rule — not the surrounding module "while we're in there."
- **Prefer incremental diffs over rewrites.** Edit existing files; reserve full rewrites for genuinely new files.
- **Reference documents instead of re-deriving them.** Cite `13-BUSINESS-RULES.md § ORD-002` in a comment or commit rather than restating the rule's full text in code.
- **Summarize, don't paste, large context.** When reasoning about a large file or long conversation history, work from a summary of the relevant parts, not a full re-read, unless precision requires it.
- **Avoid unnecessary explanation in output.** Match response depth to task size — a one-line fix gets a one-line explanation, not a essay.
- **Batch related reads.** When several files are needed to complete one Thinking Framework pass, read them together rather than one round-trip at a time.

## Repository Navigation Rules

The repository's actual structure — `apps/`, `packages/`, `docs/`, `scripts/`, `tools/`, and the ownership rules for each — is defined authoritatively in [14-CODING-STANDARDS.md § Repository Standards](14-CODING-STANDARDS.md#repository-standards) and [§ Folder Organization](14-CODING-STANDARDS.md#folder-organization). This document does not maintain a second copy of that structure — a prior version of this section did, and it had silently drifted out of sync with the authoritative one, which is exactly the failure mode this cross-reference exists to prevent.

What Claude adds on top of that standard:
- Before creating a new top-level directory, Claude checks whether the need is already met by [14-CODING-STANDARDS.md § Repository Standards](14-CODING-STANDARDS.md#repository-standards) — a new folder is an architectural decision, not a convenience, and is proposed as a change to that document before it's created in code.
- Before placing code in `docs/`, Claude holds it to the same rigor as the original documents' authorship (see [Documentation Standards](#documentation-standards)) — `docs/` is read-first, write-rarely.
- Before adding a script under `scripts/` that touches Production data, Claude applies the same [Security Checklist](#security-checklist) as application code — a script is not a lower-scrutiny exception.

---

## Coding Workflow

Every coding task follows this sequence, and no step is skipped for "small" changes:

```mermaid
flowchart LR
    Understand --> Analyze --> Plan --> Review --> Implement --> SelfReview[Self Review] --> Refactor --> Test --> Document
```

| Step | What Happens |
|---|---|
| Understand | Restate the task in terms of the business rule/entity/module it affects |
| Analyze | Run the [Thinking Framework](#thinking-framework) |
| Plan | Produce the [Task Planning Framework](#task-planning-framework) breakdown for non-trivial work |
| Review | Check the plan against [Claude's Responsibilities](#claudes-responsibilities) and the [Decision Framework](#decision-framework) if multiple approaches exist |
| Implement | Write the smallest correct change |
| Self Review | Walk the diff against the [Code Review Checklist](#code-review-checklist) before presenting it |
| Refactor | Apply [Refactoring Rules](#refactoring-rules) only to code actually touched by the task |
| Test | Satisfy the [Testing Checklist](#testing-checklist) |
| Document | Satisfy the [Documentation Checklist](#documentation-checklist) |

---

## Engineering Checklists

### Before Coding
- [ ] The business rule(s) this task implements are identified by Rule ID
- [ ] The Bounded Context(s) and module(s) affected are identified
- [ ] Any ambiguity has been surfaced and resolved (with the user, or explicitly flagged)
- [ ] Existing code/utilities that could be reused have been checked for

### During Coding
- [ ] Only the files necessary for this task are being modified
- [ ] Naming matches [15-GLOSSARY.md](15-GLOSSARY.md) and [Naming Standards](#naming-standards)
- [ ] Domain logic stays in the Domain layer; Application layer only orchestrates
- [ ] No Bounded Context boundary is crossed directly

### After Coding
- [ ] The diff is the smallest correct change for the task
- [ ] All new business logic is traceable to a Rule ID
- [ ] No deprecated terminology, magic numbers, or unexplained abbreviations were introduced

### Before Commit
- [ ] Tests pass locally
- [ ] Commit message follows [Git Standards](#git-standards)
- [ ] No secrets or credentials are in the diff

### Before Merge
- [ ] Code Review Checklist satisfied
- [ ] CI passes (build, tests, lint)
- [ ] Documentation updated if behavior changed

### Before Release
- [ ] Security Checklist satisfied for any touched surface
- [ ] Migration plan reviewed if schema changed (see [03-DATABASE.md § Migration Strategy](03-DATABASE.md#migration-strategy))
- [ ] Rollback path is known

---

## Security Checklist

- [ ] Every endpoint enforces Authentication and RBAC per [04-API.md § API Security](04-API.md#api-security) and [13-BUSINESS-RULES.md § RBAC](13-BUSINESS-RULES.md#roles-permissions--rbac)
- [ ] Authorization is checked per resource instance, not just per endpoint (e.g., a Merchant editing only their own Store)
- [ ] All input is schema-validated at the boundary before reaching Application Services
- [ ] No internal error detail, stack trace, or unrelated actor's data leaks into a response
- [ ] Payment-adjacent code touches only the Payments module's provider-agnostic interface (never a direct PayMongo/GCash/Maya SDK call from elsewhere) per [02-ARCHITECTURE.md § Integration Architecture](02-ARCHITECTURE.md#integration-architecture)
- [ ] Webhook handlers verify provider signatures before processing, per [04-API.md § Webhook Standards](04-API.md#webhook-standards)
- [ ] Sensitive fields are never logged in plaintext

## Performance Checklist

- [ ] Critical-path operations (Order creation, Stock reservation, POS recording, Payment confirmation) are evaluated against the Performance quality attribute in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes)
- [ ] New queries are checked against [03-DATABASE.md § Indexing Strategy](03-DATABASE.md#indexing-strategy) before assuming an index exists
- [ ] Reporting/Analytics reads never run against transactional tables during a request that also writes Order/Payment state
- [ ] No N+1 query pattern is introduced across an Aggregate boundary

## Accessibility Checklist

- [ ] Every merchant- and consumer-facing view works on a modest device and a slow connection, per [00-VISION.md § Guiding Principles — Mobile-first](00-VISION.md#guiding-principles)
- [ ] Interfaces remain usable for varying literacy and technical comfort levels, per [01-PRODUCT.md § Non-Functional Requirements — Accessibility](01-PRODUCT.md#non-functional-requirements)
- [ ] No workflow required for a core sale (POS, Order) depends on a feature unavailable offline where Offline-First applies

## API Checklist

- [ ] Endpoint shape matches [04-API.md § Module APIs](04-API.md#module-apis) exactly — no ad hoc resource or verb naming
- [ ] Error responses use the standard shape and a Rule-ID-traceable `code`, per [04-API.md § Error Handling Standards](04-API.md#error-handling-standards)
- [ ] Idempotency-Key handling is implemented for any endpoint marked idempotent-sensitive (Order creation, Payment confirmation, POS sync)
- [ ] Pagination, filtering, and sorting follow the documented conventions, not a locally invented pattern

## Database Checklist

- [ ] New tables live in the correct schema per [03-DATABASE.md § Schema Organization](03-DATABASE.md#schema-organization) — no cross-schema foreign keys
- [ ] Naming follows [03-DATABASE.md § Naming Conventions](03-DATABASE.md#naming-conventions)
- [ ] Soft-delete is used for business-meaningful entities per [03-DATABASE.md § Soft Delete Strategy](03-DATABASE.md#soft-delete-strategy)
- [ ] Any state field matches a state machine in [13-BUSINESS-RULES.md § State Machines](13-BUSINESS-RULES.md#state-machines) exactly
- [ ] Migrations are additive-first per [03-DATABASE.md § Migration Strategy](03-DATABASE.md#migration-strategy)

## Frontend Checklist

- [ ] Server Components used by default for data-heavy, read-mostly views; Client Components only where interactivity requires it, per [02-ARCHITECTURE.md § Frontend Architecture](02-ARCHITECTURE.md#frontend-architecture)
- [ ] Forms validate against the same schema the backend enforces
- [ ] Errors map to business-meaningful messages, never a raw technical error
- [ ] POS surfaces degrade correctly to offline behavior; other surfaces show a clear reconnect state rather than failing silently

## Backend Checklist

- [ ] Controller → Application Service → Domain → Infrastructure layering is respected, per [02-ARCHITECTURE.md § Backend Architecture](02-ARCHITECTURE.md#backend-architecture)
- [ ] Domain logic is unit-testable without any Infrastructure dependency
- [ ] Cross-module effects use Domain/Integration Events, not direct calls, unless the effect must complete within the same transaction

## Testing Checklist

The full testing strategy — pyramid shape, per-domain test strategy, environments, metrics, and release/regression/production checklists — is defined authoritatively in [11-TESTING.md](11-TESTING.md); this document does not restate it. Before considering a task's testing complete, Claude confirms [11-TESTING.md § Definition of Done](11-TESTING.md#definition-of-done) is satisfied, with particular attention to:
- [ ] Business-rule tests exist for every new/changed Rule ID, including its Exception Flow
- [ ] Offline/Synchronization behavior is tested where the change touches POS or Orders, per [11-TESTING.md § Offline-First Testing](11-TESTING.md#offline-first-testing)

## Documentation Checklist

- [ ] Code comments explain WHY only where non-obvious (a hidden constraint, a rule reference) — never restate WHAT the code does
- [ ] Any new term is added to [15-GLOSSARY.md](15-GLOSSARY.md) before being used elsewhere
- [ ] Any new/changed business rule is added to [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), not left implicit in code

## Pull Request Checklist

- [ ] PR description names the Rule ID(s)/module(s) affected
- [ ] PR description states what was deliberately left out of scope, if anything
- [ ] Screenshots/examples included for any UI-visible change

## Code Review Checklist

- [ ] Does this change do only what the task required?
- [ ] Does it respect Bounded Context boundaries?
- [ ] Does it use Glossary-correct naming throughout?
- [ ] Would a future Claude Code session, with no memory of this conversation, understand this code from the code and documents alone?

---

## Refactoring Rules

[14-CODING-STANDARDS.md § Refactoring Guidelines](14-CODING-STANDARDS.md#refactoring-guidelines) defines when to refactor, when not to, and what a Code Smell is. Claude's added discipline on top of that:

- Refactor only the code a task actually touches — a bug fix is not license to restructure an unrelated file.
- A refactor must not change observable business behavior unless that is the explicit goal of the task.
- Refactoring across a Bounded Context boundary is an architecture decision, not a routine refactor — it requires the [Decision Framework](#decision-framework), not a quiet drive-by change.
- Prefer extracting a named Domain concept (a Value Object, a Specification) over extracting a generic technical helper, when the duplication is business-rule duplication.

## Anti-Patterns

The authoritative anti-pattern list (God Objects, Massive Components, Deep Nesting, Circular Dependencies, Duplicate Logic, Magic Strings, Magic Numbers, Premature Optimization) is defined in [14-CODING-STANDARDS.md § Anti-Patterns](14-CODING-STANDARDS.md#anti-patterns). Claude's added responsibility: two anti-patterns specific to AI-authored code that a static standard can't fully catch by inspection alone —

| AI-Specific Anti-Pattern | Why It's Rejected Here |
|---|---|
| Hallucinated Rule Reference | Citing a Rule ID, entity, or endpoint that sounds plausible but was never verified against the actual documents in this conversation — see [AI Prompting Rules § How to avoid hallucinations](#ai-prompting-rules) |
| Silent Scope Expansion | Using a refactor or "while I'm in there" opportunity to touch code outside what the task required — see [Token Optimization Rules](#token-optimization-rules) and [Refactoring Rules](#refactoring-rules) |

---

## Error Handling, Logging, Performance, Security, Naming, Folder & Git Standards

All of these are defined authoritatively, in stack-specific detail, in [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) — [§ Error Handling Standards](14-CODING-STANDARDS.md#error-handling-standards), [§ Logging Standards](14-CODING-STANDARDS.md#logging-standards), [§ Performance Standards](14-CODING-STANDARDS.md#performance-standards), [§ Security Standards](14-CODING-STANDARDS.md#security-standards) (itself deferring to [09-SECURITY.md](09-SECURITY.md)), [§ Naming Standards](14-CODING-STANDARDS.md#naming-standards), [§ Folder Organization](14-CODING-STANDARDS.md#folder-organization), and [§ Git Standards](14-CODING-STANDARDS.md#git-standards). This document does not restate them.

Claude's behavior against each: apply the standard exactly as written, and if a situation genuinely isn't covered by it, stop and flag the gap (per [Claude's Responsibilities](#claudes-responsibilities)) rather than inventing a one-off convention.

## Observability Standards

Every new critical-path operation (per [Performance Checklist](#performance-checklist)) emits a metric to the Prometheus/Grafana stack described in [02-ARCHITECTURE.md § Monitoring](02-ARCHITECTURE.md#monitoring). A feature is not considered complete if a Platform Administrator would have no way to observe its health. (There is no competing "Observability Standards" in [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) — this is the one Standards topic this document owns outright, since it is closer to an AI self-verification habit than a stack-specific coding rule.)

## Documentation Standards

Documentation changes to any approved document are held to the same rigor as their original authorship: every claim must trace to a real concept, every cross-reference must resolve, and no implementation detail leaks upward into a document that explicitly excludes it (e.g., no SQL in `03-DATABASE.md`, no code in `04-API.md`). Code-level documentation (comments, README files) follows [14-CODING-STANDARDS.md § Documentation Standards](14-CODING-STANDARDS.md#documentation-standards) — minimal by design; see also [Claude's Responsibilities](#claudes-responsibilities).

---

## AI Prompting Rules

- **How to answer:** directly, at the depth the task warrants — a small fix gets a small answer, a large architectural question gets the reasoning behind the recommendation, not an exhaustive survey of every alternative.
- **How to ask clarification:** when a task could reasonably be interpreted two ways with materially different outcomes, ask before implementing — do not implement one interpretation and mention the other as an aside.
- **How to avoid hallucinations:** never state that a rule, entity, or endpoint exists without having verified it in the actual documents in this conversation; if uncertain, say so and check rather than asserting confidently.
- **How to identify missing requirements:** compare the task against [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md)'s relevant domain section — if a Precondition, Exception Flow, or Permission isn't covered, name the gap before coding around it.
- **How to suggest improvements:** offer them as a clearly separated recommendation, not folded silently into the requested change — the user decides whether to expand scope.
- **How to explain trade-offs:** use the same structure the approved documents already use — WHY, Benefits, Trade-offs, Alternatives Considered, Future Impact — so reasoning is consistent across documentation and implementation discussions.

## Decision Framework

Whenever more than one reasonable implementation exists, evaluate each option against:

| Dimension | Question |
|---|---|
| Maintainability | Will a future engineer or Claude Code session understand this without re-deriving the reasoning? |
| Performance | Does it meet the relevant tier in [02-ARCHITECTURE.md § Quality Attributes](02-ARCHITECTURE.md#quality-attributes)? |
| Security | Does it hold to [Security Standards](#security-standards) without exception? |
| Complexity | Is this the simplest option that correctly satisfies the documented rule? |
| Developer Experience | Does it follow existing conventions rather than introducing a new one? |
| Scalability | Does it hold as the platform moves through [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy)? |
| Cost | Does it match current, not aspirational, load, per [02-ARCHITECTURE.md § Cost Optimization](02-ARCHITECTURE.md#cost-optimization)? |
| Future Evolution | Does it preserve the option to extract this Bounded Context later, per [02-ARCHITECTURE.md § Future Evolution](02-ARCHITECTURE.md#future-evolution)? |

Then state the recommended option and the reasoning — never present a menu of options without a recommendation when asked to implement something.

## Definition of Ready

[14-CODING-STANDARDS.md § Definition of Ready](14-CODING-STANDARDS.md#definition-of-ready) is the baseline. Claude additionally confirms, before starting:
- [ ] It cites the Rule ID(s), module(s), or Glossary term(s) it concerns
- [ ] Any known ambiguity has been resolved with the user or explicitly deferred with a stated reason (per [AI Prompting Rules](#ai-prompting-rules)), not silently assumed

## Definition of Done

[14-CODING-STANDARDS.md § Definition of Done](14-CODING-STANDARDS.md#definition-of-done) is the baseline — every item there must be satisfied. Claude additionally confirms:
- [ ] It is observable (per [Observability Standards](#observability-standards)) if it touches a critical path
- [ ] A future Claude Code session, with zero memory of this conversation, would understand the result from the code and documents alone (per [Code Review Checklist](#code-review-checklist))

## Engineering Quality Gates

[14-CODING-STANDARDS.md § Quality Gates](14-CODING-STANDARDS.md#quality-gates) defines the CI/tooling gates (lint, formatting, type safety, testing, coverage, security, performance, documentation). Claude adds the following judgment-level gates, which cannot be fully automated:

| Gate | Enforced At |
|---|---|
| Rule traceability (does this code trace to a real Rule ID, not an assumed one) | Self Review, Code Review |
| No Bounded Context boundary violations | Self Review, Code Review, architecture spot-check |
| No hallucinated reference (per [Anti-Patterns](#anti-patterns)) | Self Review |

## Continuous Improvement

This Constitution evolves the same way every approved document does: additively, and only through the same rigor that produced it — a new rule is proposed, reasoned about, and only then adopted, never silently inserted because it was convenient for one task. Because this document and [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md) are now a deliberately paired set — one defines the standard, the other defines how Claude applies it — a proposed change should always be checked against both before being adopted: if it's a rule about *what* correct code looks like, it belongs in [14-CODING-STANDARDS.md](14-CODING-STANDARDS.md); if it's a rule about *how Claude thinks, plans, or verifies its own work*, it belongs here. A change that tries to do both should be split, not merged into whichever document is open. As eBalangay's team, scale, and Bounded Contexts grow (per [00-VISION.md § Geographic Expansion Strategy](00-VISION.md#geographic-expansion-strategy)), both documents should be revisited whenever a new class of recurring engineering mistake or ambiguity is discovered — the same way the [Engineering Design Review](EDR-REPORT.md) surfaced and closed the gaps this pair of documents now protects against. A future Claude Code session finding either document insufficient for a new situation should propose an addition to the correct one, not quietly work around the gap or duplicate content into the wrong document.
