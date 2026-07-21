<!--
Before opening this PR, confirm it has already been through
docs/08-CONTRIBUTING.md § Development Workflow (Planning → Issue Analysis →
Architecture Review → Implementation → Testing → Documentation) — this
template records the outcome of that workflow, it does not replace it.
-->

## Summary

<!-- One or two sentences: what changed and why. State the WHY, not just the WHAT. -->

## Related Issue / ADR

<!--
Link the issue this closes (e.g. "Closes #12"), and/or the Rule ID(s),
Bounded Context(s), and Roadmap Phase this work belongs to
(per docs/06-ROADMAP.md § Development Phases).

If this PR introduces or changes an architecture decision, link the
relevant docs/07-DECISIONS.md ADR (or state that a new ADR is included).
-->

- Closes: #
- Rule ID(s) / Module(s):
- Roadmap Phase:
- ADR (if applicable):

## Scope

<!--
State what this PR deliberately does NOT cover, per
docs/05-CLAUDE.md § Anti-Patterns (Silent Scope Expansion). A PR that
grows beyond its stated scope mid-review is a review-blocking defect,
not a bonus.
-->

- In scope:
- Explicitly out of scope:

## Architecture Impact

<!--
Does this PR touch Core Architecture, a Bounded Context boundary, the
database schema, or a cross-cutting packages/* contract? If yes, confirm
it was reviewed against docs/02-ARCHITECTURE.md and does not silently
reverse a docs/07-DECISIONS.md ADR.
-->

- [ ] No architecture impact
- [ ] Architecture impact — reviewed against docs/02-ARCHITECTURE.md and docs/07-DECISIONS.md (explain below)

## Security Considerations

<!--
Per docs/09-SECURITY.md and docs/08-CONTRIBUTING.md § Security
Responsibilities. Flag anything touching Authentication, Authorization,
Payments, Secrets, or PII — these require a Security-aware reviewer
regardless of which module the change is nested in.
-->

- [ ] No security-relevant change
- [ ] Security-relevant change (Authentication / Authorization / Payments / Secrets / PII) — Security-aware review requested

## Testing

<!-- Per docs/11-TESTING.md § Definition of Done. -->

- [ ] Normal Flow covered
- [ ] Exception Flow covered
- [ ] Manually verified (describe how, below)

<!-- Describe test evidence, or why a category doesn't apply -->

## Documentation Updates

<!--
Per docs/08-CONTRIBUTING.md § Documentation Standards: any change adding
or modifying a business rule, entity, API endpoint, glossary term, or
architecture decision updates the corresponding document in THIS PR, not
a follow-up.
-->

- [ ] No documentation impact
- [ ] Documentation updated in this PR (list files):
- [ ] Documentation update deliberately deferred (explain why, and link the follow-up issue)

## Checklist

- [ ] Self-reviewed against [14-CODING-STANDARDS.md § Code Review Checklist](../docs/14-CODING-STANDARDS.md#code-review-checklist)
- [ ] No business rule, entity, or ADR-level decision was invented without prior approval (per [05-CLAUDE.md](../docs/05-CLAUDE.md))
- [ ] CI is green
- [ ] No unresolved review comments from a prior round
- [ ] Screenshots attached for any UI-visible change

## Reviewer Notes

<!--
Anything a reviewer should pay particular attention to, known
trade-offs made, or open questions you want resolved during review.
-->
