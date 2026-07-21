# eBalangay

The Digital Operating System for Philippine MSMEs.

This is a pnpm + Turborepo monorepo. All product, architecture, and engineering documentation lives in [`docs/`](docs/) — start with [`docs/16-IMPLEMENTATION-PLAYBOOK.md`](docs/16-IMPLEMENTATION-PLAYBOOK.md) for how the platform is built, or [`docs/08-CONTRIBUTING.md`](docs/08-CONTRIBUTING.md) for contributor workflow.

## Getting started

```bash
pnpm install
pnpm build
pnpm dev
```

## Structure

| Path | Purpose |
|---|---|
| `apps/` | Deployable applications (`web`, `api`, `mobile`) and reserved future extractions (`apps/future/*`) |
| `packages/` | Shared, platform-agnostic packages consumed by every app |
| `infrastructure/` | Deployment, container, and environment configuration |
| `docs/` | Product, architecture, and engineering documentation — the source of truth |
| `scripts/` | One-off and repeatable operational scripts |
| `tools/` | Shared build, lint, and codegen tooling |

See [`docs/14-CODING-STANDARDS.md`](docs/14-CODING-STANDARDS.md) § Repository Standards for the full, authoritative repository tree.
