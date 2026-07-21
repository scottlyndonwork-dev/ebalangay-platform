# Security Policy

This file exists at the repository root because GitHub surfaces it in the **Security** tab and in the "Report a vulnerability" flow — it is a pointer, not a duplicate. The authoritative security architecture, threat model, and standards live in [`docs/09-SECURITY.md`](docs/09-SECURITY.md).

## Reporting a Vulnerability

**Do not open a public GitHub Issue for a suspected vulnerability.** Per [`docs/08-CONTRIBUTING.md` § Security Responsibilities](docs/08-CONTRIBUTING.md#security-responsibilities) and [`docs/09-SECURITY.md` § Incident Response](docs/09-SECURITY.md#incident-response), a public issue discloses the vulnerability to every potential attacker before it can be fixed.

Instead, use GitHub's private vulnerability reporting:

1. Go to the **Security** tab of this repository.
2. Select **Report a vulnerability**.
3. Describe the issue in as much detail as you can — affected component, reproduction steps, and potential impact.

This opens a private advisory visible only to maintainers until a fix is ready, consistent with responsible disclosure.

## What Happens Next

Handled per [`docs/09-SECURITY.md` § Incident Response](docs/09-SECURITY.md#incident-response):

| Phase | What Happens |
|---|---|
| Detection | The report is triaged immediately upon receipt. |
| Containment | Any compromised credential is revoked and rotated per [`docs/09-SECURITY.md` § Secrets Management](docs/09-SECURITY.md#secrets-management); affected accounts are suspended pending investigation. |
| Recovery | Systems are restored per [`docs/09-SECURITY.md` § Business Continuity](docs/09-SECURITY.md#business-continuity); affected users are notified where required. |
| Lessons Learned | Every incident produces a documented postmortem; a gap found in the documentation is closed as a formal document update, not a silent fix. |

## Supported Versions

eBalangay is pre-MVP (see [`docs/06-ROADMAP.md` § Release Strategy](docs/06-ROADMAP.md#release-strategy)) and does not yet have a public release with a supported-version matrix. Until General Availability, only the latest commit on `main` is supported; security fixes are not backported to tags.

## Scope

In scope: this repository and the applications/packages it builds (`apps/*`, `packages/*`, `infrastructure/*`). Out of scope: third-party services eBalangay integrates with (PayMongo, Cloudflare, DigitalOcean, Vercel) — report those directly to the respective vendor.
