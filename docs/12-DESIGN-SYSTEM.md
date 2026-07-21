# 12-DESIGN-SYSTEM.md

**eBalangay — Design System**

> This is the permanent design standard for eBalangay. It is subordinate to [00-VISION.md](00-VISION.md) and [01-PRODUCT.md](01-PRODUCT.md) for *why* design decisions are made, uses terminology exactly as defined in [15-GLOSSARY.md](15-GLOSSARY.md), reflects the states and rules in [13-BUSINESS-RULES.md](13-BUSINESS-RULES.md), and is built to be implemented within the frontend and shared-package architecture in [02-ARCHITECTURE.md § Frontend Architecture](02-ARCHITECTURE.md#frontend-architecture) and [§ Shared Package Architecture](02-ARCHITECTURE.md#shared-package-architecture). **This is one design system, not one per platform** — every screen, component, icon, spacing value, and animation across Web, Mobile, and future Desktop must follow this document, implemented once in `packages/design-system` and `packages/ui` per [14-CODING-STANDARDS.md § Shared Package Standards](14-CODING-STANDARDS.md#shared-package-standards).
>
> This document contains **no React components, no Tailwind classes, no CSS, and no implementation code** — only design tokens, standards, and rationale for engineers and designers to implement against.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Design Philosophy](#design-philosophy)
3. [Design Principles](#design-principles)
4. [Brand Identity](#brand-identity)
5. [Logo Guidelines](#logo-guidelines)
6. [Color System](#color-system)
7. [Typography](#typography)
8. [Spacing System](#spacing-system)
9. [Elevation System](#elevation-system)
10. [Border Radius System](#border-radius-system)
11. [Iconography](#iconography)
12. [Illustration Style](#illustration-style)
13. [Photography Guidelines](#photography-guidelines)
14. [Motion Design](#motion-design)
15. [Responsive Design](#responsive-design)
16. [Platform-Specific Adaptations](#platform-specific-adaptations)
17. [Accessibility](#accessibility)
18. [Layout System](#layout-system)
19. [Navigation](#navigation)
20. [Component Library](#component-library)
21. [Marketplace Components](#marketplace-components)
22. [Merchant Dashboard Components](#merchant-dashboard-components)
23. [Rider Components](#rider-components)
24. [Admin Components](#admin-components)
25. [Forms](#forms)
26. [Notifications](#notifications)
27. [Design Tokens](#design-tokens)
28. [Dark Mode Strategy](#dark-mode-strategy)
29. [Figma Standards](#figma-standards)
30. [Storybook Standards](#storybook-standards)
31. [UI Review Checklist](#ui-review-checklist)
32. [UX Review Checklist](#ux-review-checklist)
33. [Accessibility Checklist](#accessibility-checklist)
34. [Future Evolution](#future-evolution)

---

## Executive Summary

eBalangay's Design System exists to give every surface — Consumer app, Merchant Dashboard, POS, Rider app, Admin Console — one coherent visual and interaction language, so a Merchant who learns one part of the product already understands the rest. Every decision here is judged against the same bar [01-PRODUCT.md § Product Principles](01-PRODUCT.md#product-principles) sets for the product itself: does it work at the counter, on a phone, without signal, for someone who may not be technically confident? This document is the single source of truth for that visual language — tokens, components, accessibility standards, and the reasoning behind each — so design and engineering never have to reconcile two different answers to the same question.

## Design Philosophy

Design here is not decoration — it is trust made visible. A Micro Business owner (per [01-PRODUCT.md § User Personas — Nanay Elena](01-PRODUCT.md#user-personas)) deciding whether to trust eBalangay with her daily sales forms that judgment in the first few seconds of looking at the interface. The system is deliberately **modern, clean, professional, fast, trustworthy, accessible, minimal, mobile-first, and offline-first** — never trend-chasing, never decorative at the expense of clarity, and never assuming a large screen, fast connection, or confident user as the default case.

## Design Principles

| Principle | Application |
|---|---|
| Clarity | Every screen states what it is and what action is expected without requiring inference |
| Consistency | The same action (e.g., "confirm," "cancel") looks and behaves identically everywhere it appears, across every surface |
| Accessibility | Every interface is usable at WCAG 2.2 AA, regardless of device, connection, or ability — see [Accessibility](#accessibility) |
| Efficiency | The fewest steps and the least cognitive load to complete a task, especially POS and Order-related tasks under time pressure |
| Recognition over Recall | Interfaces show available options and current state rather than requiring the user to remember a hidden command or prior screen |
| Feedback | Every user action produces an immediate, visible response — a tap, submission, or sync always confirms itself |
| Predictability | A control behaves the same way every time it's used; no context-dependent surprise behavior |
| Simplicity | The interface shows what's needed for the current task and defers the rest, per [01-PRODUCT.md § Product Principles — Progressive complexity](01-PRODUCT.md#product-principles) |
| Trust | Every visual signal (a status badge, a loading state, a confirmation) must be accurate — a false "synced" or "paid" indicator is a trust failure, not a cosmetic bug |

---

## Brand Identity

- **Mission Alignment:** the brand exists to make a Philippine MSME feel it is being taken seriously by a professional, capable platform — never patronizing, never foreign-feeling, always grounded in [00-VISION.md § Company Philosophy](00-VISION.md#company-philosophy).
- **Brand Personality:** capable, warm, direct, unpretentious, quietly confident — a trusted local partner, not a flashy foreign startup.
- **Brand Voice:** plain language over jargon; short, direct sentences; respectful of the reader's time and intelligence regardless of their technical literacy (per [01-PRODUCT.md § Non-Functional Requirements — Accessibility](01-PRODUCT.md#non-functional-requirements)). Never condescending, never overly casual in contexts involving money or business status.
- **Visual Language:** clean geometric forms, generous whitespace, a restrained color palette anchored by the primary brand color, and interface chrome that recedes so Product photos, Order data, and business numbers are what the user actually sees.

## Logo Guidelines

### Mark Description

The eBalangay mark is a **shopping-bag silhouette whose base tapers into a single downward point**, reading simultaneously as a bag handle and as a map pin — a deliberate, literal fusion of *commerce* and *place* that encodes [01-PRODUCT.md § Marketplace Overview — Hyperlocal Marketplace](01-PRODUCT.md#marketplace-overview) directly into the brand mark. Centered within the bag is a white circular emblem containing a linework illustration of a **Balangay** — the ancient Filipino outrigger boat that gives the platform its name, per [00-VISION.md § Glossary](00-VISION.md#glossary) — under sail, riding a wave line at the base of the circle. The mark is rendered in a single flat fill of `color.primary` (`#05B2FF`) with all detail (bag outline, handle, emblem circle, boat linework, waves) carried in white negative space; no gradients, no secondary colors, no drop shadows.

> **Callout — Why This Mark:** Every element is load-bearing, not decorative. The bag = Marketplace/commerce. The pin-shaped base = Hyperlocal, per [01-PRODUCT.md § Marketplace Overview](01-PRODUCT.md#marketplace-overview). The Balangay = the platform's name and its founding metaphor of a community built vessel sailing toward a shared destination, per [00-VISION.md § Glossary — Balangay](00-VISION.md#glossary). A logo built from three unrelated decorative shapes would not have survived this system's own "explain WHY" discipline; this one does.

### Construction Rules

| Aspect | Rule |
|---|---|
| Usage | The mark always appears as the single-color (`color.primary`) bag-and-emblem lockup described above; it is never stretched, skewed, recolored outside approved variants (see Background Rules), or placed at an angle |
| Spacing | A minimum clear-space margin, equal to the width of the bag's handle opening, is maintained on all sides — no text, icon, or edge of the viewport may intrude |
| Minimum Sizes | The mark is never rendered so small that the interior Balangay linework (the sail's vertical rib details and the wave line) becomes illegible; below that size, use a simplified favicon-only reduction (bag silhouette without interior linework) rather than shrinking the full mark |
| Background Rules | On light surfaces, the mark renders in full `color.primary` on white/near-white, exactly as designed. On dark surfaces (see [Dark Mode Strategy](#dark-mode-strategy)) or on photography, the mark renders as a flat white silhouette (bag + emblem outline, boat linework in `color.primary` or white-on-primary-circle) rather than losing contrast against a dark background |
| Incorrect Usage | Never recolor the fill to an off-brand color; never separate the bag silhouette from the Balangay emblem and use either half alone as a standalone mark; never add a drop shadow, outline, or bevel not in the approved flat-fill treatment; never place the full-color mark over a busy photograph without a solid or near-solid scrim behind it; never redraw or approximate the Balangay linework freehand |

---

## Color System

### Primary & Secondary

| Token | Hex | Usage |
|---|---|---|
| `color.primary` | `#05B2FF` | Primary brand actions, active states, key highlights |
| `color.primary.hover` | Darkened variant of `#05B2FF` | Hover/pressed state for primary actions |
| `color.primary.subtle` | Light-tinted variant of `#05B2FF` | Subtle backgrounds for selected/active elements |
| `color.secondary` | A complementary neutral-warm accent | Secondary emphasis, without competing with primary actions |

### Semantic State Colors

| Token | Purpose | Cross-Reference |
|---|---|---|
| `color.success` | Confirmed, completed, positive outcomes | e.g., Order `Completed`, Payment `Confirmed` per [13-BUSINESS-RULES.md § State Machines](13-BUSINESS-RULES.md#state-machines) |
| `color.warning` | Attention needed, not yet an error | e.g., `LowStock`, `PendingApproval` |
| `color.error` | Failure, rejection, blocking issue | e.g., `Rejected`, `DeliveryFailed`, validation errors |
| `color.info` | Neutral, informational | e.g., in-progress states, tips, non-urgent notices |

### Neutral, Background, Surface, Border, Text

| Token | Purpose |
|---|---|
| `color.neutral.0` – `color.neutral.900` | Full neutral ramp from lightest to darkest, used for backgrounds, borders, and disabled states |
| `color.background` | The base page background |
| `color.surface` | Elevated content containers (cards, sheets, dialogs) — see [Elevation System](#elevation-system) |
| `color.border` | Default dividing lines and input borders |
| `color.border.focus` | Focus-visible border, meeting [Accessibility](#accessibility) contrast requirements |
| `color.text.primary` | Primary reading text |
| `color.text.secondary` | Supporting/secondary text |
| `color.text.disabled` | Disabled/inactive text |
| `color.text.inverse` | Text on dark/primary-colored surfaces |

### Interactive States

| State | Rule |
|---|---|
| Default | Base token color |
| Hover | Darkened/lightened by a fixed, documented step from default |
| Pressed/Active | Further darkened/lightened step, always distinguishable from Hover |
| Focus | Always paired with a visible focus ring per [Accessibility](#accessibility) — color alone never indicates focus |
| Disabled | Reduced-contrast neutral token, never the semantic color at reduced opacity alone (to avoid ambiguous meaning) |

> **Callout — Why Semantic Tokens, Not Raw Hex Values, in Components:** Components reference `color.success`, never a raw hex value directly. This is what makes [Dark Mode Strategy](#dark-mode-strategy) and future rebranding possible without touching component logic — see the Architecture Decision below.

### Architecture Decision: Semantic Color Tokens over Direct Hex References

| Aspect | Detail |
|---|---|
| WHY | Components must reflect meaning (success, warning, error), not a specific color value, so theme changes (dark mode, future rebrand) don't require touching component code |
| Benefits | One token change updates every instance of that meaning across every surface simultaneously |
| Trade-offs | Requires discipline to never "quick-fix" with a raw hex value in a one-off component |
| Future Evolution | Enables Dark Mode (see [Dark Mode Strategy](#dark-mode-strategy)) and any future brand palette evolution without a component rewrite |

---

## Typography

| Category | Guidance |
|---|---|
| Font Families | One primary sans-serif typeface for all UI text (headings, body, buttons, captions); one monospace typeface reserved for Code/receipt-style numeric display (e.g., Order/Reference IDs) |
| Display | Largest scale step, used sparingly for hero/landing moments only |
| Headings | A defined scale of heading levels (H1–H4) used consistently for page and section titles across every surface |
| Body | The default reading size, tuned for legibility on a modest mobile screen at arm's length |
| Captions | Smallest text size, used for metadata (timestamps, secondary labels) — never used for anything actionable or critical |
| Buttons | A dedicated, slightly heavier weight than body text, sized for legibility at minimum touch-target size |
| Code | Monospace, used only for IDs, receipt numbers, and similar literal values |
| Weights | A restrained set (Regular, Medium, Semibold) — no more than three weights in active use platform-wide |
| Line Heights | Generous enough for comfortable reading on small screens; tighter for headings, looser for body |
| Letter Spacing | Default tracking for body text; slightly increased tracking for all-caps labels/badges only |
| Scale | A modular type scale with a fixed step ratio, so every text size in the system is a token, never an arbitrary one-off value |

---

## Spacing System

- **4pt / 8pt Grid:** all spacing, sizing, and layout values are multiples of a 4pt base unit (with 8pt as the most common increment), so every surface shares one consistent rhythm.
- **Container Widths:** each breakpoint (see [Responsive Design](#responsive-design)) has a defined maximum content width, preventing line lengths or touch targets from stretching uncomfortably on large displays.
- **Padding:** consistent internal padding tokens scale predictably from mobile to desktop rather than being redefined per component.
- **Margins:** consistent external spacing tokens separate sections and components, avoiding one-off pixel values anywhere in the system.
- **Responsive Spacing:** spacing tightens on mobile and loosens on larger breakpoints using the same token scale, not a separate mobile-only spacing system.

## Elevation System

| Layer | Purpose |
|---|---|
| Base (0) | Page background |
| Raised (1) | Cards, list items — subtle shadow, minimal separation |
| Overlay (2) | Dropdowns, tooltips, popovers |
| Modal (3) | Dialogs, Drawers, Sheets — strongest shadow, dims content beneath |
| Toast (4) | Always rendered above all other layers, including Modal |

**Z-index Philosophy:** z-index values are assigned per named layer above, never as arbitrary per-component numbers — a new component picks the layer that matches its purpose, it never invents a new stacking value.

## Border Radius System

| Token | Usage |
|---|---|
| `radius.none` | Table cells, dividers |
| `radius.sm` | Inputs, small buttons, badges |
| `radius.md` | Cards, dialogs, standard buttons |
| `radius.lg` | Sheets, large containers |
| `radius.full` | Avatars, pills, circular icon buttons |

A single consistent radius scale (rather than per-component custom values) is what makes the interface read as one coherent system rather than a set of independently designed screens.

---

## Iconography

- **Style:** a single consistent icon style (line-based, consistent stroke weight) is used platform-wide — no mixing of filled and outlined icon sets.
- **Sizes:** icons are defined at a small fixed set of sizes (matching the type scale steps they pair with), never arbitrarily scaled per instance.
- **Consistency Rules:** the same icon always represents the same concept across every surface (e.g., the icon for "Delivery" never changes meaning between the Consumer app and the Rider app).

## Illustration Style

Illustrations (empty states, onboarding) use a warm, simple, geometric style consistent with [Brand Identity](#brand-identity) — grounded and professional rather than cartoonish, and always depicting realistic Philippine MSME contexts rather than generic stock-illustration scenes.

## Photography Guidelines

Product and Merchant photography prioritizes authenticity over polish — real storefronts and real products, well-lit and honestly represented, never stock photography that misrepresents what a Customer will actually receive. This directly supports the Trust design principle and the platform's Non-Negotiable against merchant/customer trust being spent for convenience (per [00-VISION.md § Non-Negotiables](00-VISION.md#non-negotiables)).

---

## Motion Design

- **Animation Philosophy:** motion clarifies state change and spatial relationships — it is never decorative for its own sake, and it is always fast enough to not feel like it's slowing the user down on a modest device.
- **Durations:** a small set of standard duration tokens (fast, standard, slow) covers all transitions; nothing animates longer than necessary to be perceived as smooth.
- **Easing:** a consistent, small set of easing curves is used platform-wide — ease-out for elements entering, ease-in for elements exiting.
- **Loading:** loading states always communicate progress or, at minimum, that the system is working — never a frozen or ambiguous screen (see [Component Library — Skeleton Loaders](#component-library)).
- **Micro-interactions:** small, purposeful feedback (a button press state, a checkmark on save) confirms every user action per the Feedback design principle.
- **Transitions:** screen and state transitions are short and directional, helping the user maintain a mental model of where they are, especially important for less digitally confident users.

> **Callout — Reduced Motion Is Always Respected:** every animation in this system has a reduced/no-motion equivalent, honored automatically per the user's system preference — see [Accessibility § Reduced Motion](#accessibility).

---

## Responsive Design

| Breakpoint | Target | Layout Behavior |
|---|---|---|
| Mobile | Small phones and up (the primary, default design target per [00-VISION.md § Guiding Principles — Mobile-first](00-VISION.md#guiding-principles)) | Single-column layouts, bottom-anchored primary navigation, full-width components |
| Tablet | Mid-size touch devices | Two-column layouts where content allows; navigation may shift to a side rail |
| Desktop | Merchant Dashboard and Admin Console primary target for seated use | Multi-column layouts, persistent sidebar navigation, denser data tables |
| Large Displays | Wide monitors | Content remains capped at a maximum container width (see [Spacing System](#spacing-system)) rather than stretching indefinitely |

> **Callout — Mobile Is the Baseline, Not an Adaptation:** every component is designed for Mobile first and enhanced upward, never designed for Desktop and compressed down — this mirrors [01-PRODUCT.md § Product Principles — "Works at the counter, not just at the desk"](01-PRODUCT.md#product-principles).

---

## Platform-Specific Adaptations

> **New in v2.0.** One design system serves Web (browser), Mobile (native Android/iOS via Expo/React Native), and future Desktop. Tokens and semantic meaning (per [Design Tokens](#design-tokens)) never change per platform — only their rendering mechanism does. This section states where a platform-specific adaptation is legitimate and where it is not.

| Concern | Web | Mobile (Native) | Rule |
|---|---|---|---|
| Navigation chrome | Top Navigation + responsive Sidebar/Bottom Navigation per [Navigation](#navigation) | Native Bottom Navigation and native stack/tab navigators (Expo Router) | Same information architecture, native-idiomatic chrome — a Mobile user should never feel like they're using a web page in a wrapper |
| Touch Interactions | Pointer + touch, hover states meaningful | Touch-only, no hover state — every "hover" affordance on Web has a Mobile equivalent expressed through Pressed/Active state alone | Components must never rely on hover to reveal required information or controls on any platform, including Web, since hover cannot be assumed even there (touchscreen laptops, tablets) |
| Gestures | Click, keyboard | Swipe-to-action (e.g., dismiss a Notification), pull-to-refresh, long-press context menus | Gestures are additive shortcuts to actions also reachable via a visible, tappable control — never the only way to perform an action |
| Typography rendering | Web font loading per [Typography](#typography) | Platform-appropriate font rendering via the same type scale tokens | Type scale steps and weights are identical; only the font-loading mechanism differs |
| Elevation rendering | CSS shadows per [Elevation System](#elevation-system) | Native shadow/elevation APIs (iOS shadow properties, Android elevation) | Same elevation *levels* and meaning; rendering technique is platform-native |
| Status bar / safe areas | N/A | Respects device notches, home indicators, and status bar per platform safe-area guidelines | Mobile-only concern; never a Web design token |
| Native OS patterns | Browser-standard form controls where appropriate | Native-feeling pickers (Date Picker, Dropdowns render as native OS pickers where that is the more idiomatic pattern) | A component's *contract* (props, states, semantics) is shared; its *rendering* may be fully native where that better serves platform-idiomatic expectations, per [02-ARCHITECTURE.md § Shared Package Architecture](02-ARCHITECTURE.md#shared-package-architecture) — this is `ui` adapting `design-system`, not a second design system |

### Architecture Decision: Shared Token Contract, Platform-Native Rendering

| Aspect | Detail |
|---|---|
| WHY | A Rider glancing at a phone mid-delivery needs native-feeling, fast interactions; a Merchant reviewing Reports at a desk needs a dense, mouse-and-keyboard-optimized Web experience — forcing one rendering approach onto both would compromise one platform to serve the other |
| Benefits | Every platform feels appropriate to its context while remaining unmistakably "eBalangay" through shared tokens, color, typography scale, and interaction meaning |
| Trade-offs | Requires `packages/ui` to maintain two rendering implementations (web, native) per component instead of one — more implementation work than a single shared renderer, in exchange for a genuinely native feel |
| Future Evolution | A future Desktop client follows the same pattern: shared token contract, its own idiomatic rendering (native OS window chrome, keyboard shortcuts, multi-window support) — never a fourth design system |

---

## Accessibility

- **WCAG 2.2 AA** is the minimum bar for every surface, with no exceptions for internal (Admin) tools.
- **Color Contrast:** all text and meaningful icon/UI element contrast ratios meet or exceed WCAG 2.2 AA; semantic colors (success/warning/error) are never the sole means of conveying meaning — always paired with text or an icon.
- **Keyboard Navigation:** every interactive element on desktop surfaces (Merchant Dashboard, Admin Console) is reachable and operable via keyboard alone, in a logical tab order.
- **Screen Readers:** every component has correct semantic markup and labeling so its purpose and state are announced correctly.
- **Focus Management:** focus is always visible (see [Color System — Interactive States](#color-system)) and moves predictably — opening a Dialog moves focus into it; closing it returns focus to the triggering element.
- **Reduced Motion:** every animation degrades to an instant or minimal-motion equivalent when the user's system requests reduced motion.
- **Touch Targets:** every interactive element meets a minimum touch target size on mobile, sized for use by hands under real-world conditions (e.g., a Merchant handling a phone at a busy counter), not just an idealized tap.

| Requirement | Standard |
|---|---|
| Minimum contrast (normal text) | WCAG 2.2 AA (4.5:1) |
| Minimum contrast (large text/UI) | WCAG 2.2 AA (3:1) |
| Minimum touch target | 44x44pt equivalent minimum |
| Focus indicator | Always visible, never removed for aesthetic reasons |

---

## Layout System

- **Containers:** every page is built within a defined maximum-width container per breakpoint (see [Spacing System](#spacing-system)), horizontally centered on larger screens.
- **Grid:** a consistent column grid (e.g., 4 columns mobile, 8 tablet, 12 desktop) underlies all layouts, so alignment is predictable across screens.
- **Columns:** components span a defined number of grid columns rather than arbitrary pixel widths.
- **Spacing:** gutters between columns follow the same [Spacing System](#spacing-system) tokens as all other spacing.

## Navigation

| Pattern | Usage |
|---|---|
| Bottom Navigation | Primary navigation for the Consumer app and Rider app on mobile — thumb-reachable, consistent with Mobile-first priority |
| Sidebar | Primary navigation for Merchant Dashboard and Admin Console on tablet/desktop, collapsible on smaller viewports |
| Top Navigation | Secondary/contextual navigation (search, account, notifications) across all surfaces |
| Breadcrumbs | Used in Merchant Dashboard and Admin Console for deep, hierarchical navigation (e.g., Store → Product → Variant), never in the Consumer app's flatter navigation model |

---

## Component Library

> Every component below is a documented standard — its purpose, states, and rules — not an implementation. Actual components are built in code against this specification.

| Component | Standard |
|---|---|
| Buttons | Primary, Secondary, Tertiary, and Destructive variants; each has Default, Hover, Pressed, Disabled, and Loading states; Destructive is reserved for irreversible actions (e.g., permanently closing a Store per STORE-005) |
| Inputs | Consistent label, placeholder, helper-text, and error-text pattern across every form; always paired with a visible label, never placeholder-as-label |
| Textareas | Same pattern as Inputs, with defined min/max height behavior |
| Checkboxes | Clear checked/unchecked/indeterminate states, always paired with a clickable label |
| Radio Buttons | Used for mutually exclusive choices only, never for a single toggle (use Switches instead) |
| Switches | Used for binary on/off settings (e.g., Store manual Open/Closed override per STORE-003) |
| Dropdowns | Used for selection among a bounded, known set of options (e.g., Category per PROD-006) |
| Autocomplete | Used where the option set is large/searchable (e.g., Product search) |
| Date Picker | Used for Store Operating Hours, Promotion validity windows, and similar date-bound rules |
| Search | A consistent search pattern across Marketplace discovery and Dashboard data tables |
| Cards | The base container for Product, Store, Merchant, and Order summaries — see [Marketplace Components](#marketplace-components) |
| Tables | Used for dense operational data (Orders, Inventory, Reports) in Merchant Dashboard/Admin Console; never used for Consumer-facing browsing |
| Lists | Used for simpler, single-column collections (Notifications, Activity) |
| Badges | Used exclusively to represent a defined State Machine value (Order Status, Merchant Status, etc.) per [13-BUSINESS-RULES.md § State Machines](13-BUSINESS-RULES.md#state-machines) — never a free-text label |
| Avatars | Represent a Customer, Merchant, Rider, or Employee identity consistently across every surface |
| Alerts | Inline, persistent messages (e.g., "Store is Closed") — distinct from Toasts, which are transient |
| Dialogs | Used for confirmations and focused single-task interruptions (e.g., confirming an Order Cancellation) |
| Drawers | Used for supplementary content that doesn't require leaving the current context (e.g., Order detail from a list) |
| Sheets | Mobile-optimized bottom-anchored equivalent of a Dialog/Drawer |
| Toasts | Transient, non-blocking confirmation of an action (e.g., "Product saved") — auto-dismissing, never used for errors requiring action |
| Progress | Used for multi-step flows (Merchant Onboarding) and determinate long-running actions (file upload) |
| Tabs | Used to switch between related views within the same context (e.g., Order tabs by status) |
| Accordions | Used to progressively disclose optional detail (e.g., Product variant detail) without overwhelming the primary view |
| Pagination | Used consistently with the cursor-based pagination model in [04-API.md § Pagination Strategy](04-API.md#pagination-strategy) |
| Empty States | Every list/table has a defined empty state with a clear next action, never a blank screen |
| Loading States | Used for indeterminate waits; paired with Skeleton Loaders for content-shaped waits |
| Skeleton Loaders | Used to preserve layout stability while content loads, reducing perceived latency on slow connections |
| Error States | Map directly to the error categories in [04-API.md § Error Handling Standards](04-API.md#error-handling-standards) — Validation, Business, Authorization, System — each with a distinct, appropriate visual treatment |
| Charts | Used in Analytics/Reports; always paired with a text-equivalent summary for accessibility |
| Maps | Used in Delivery tracking and Rider navigation; always paired with a text-based address/status fallback for low-connectivity conditions |
| File Upload | Consistent pattern across Product image upload and document verification, reflecting [09-SECURITY.md § File Upload Security](09-SECURITY.md#file-upload-security) validation feedback |

---

## Marketplace Components

| Component | Purpose |
|---|---|
| Merchant Cards | Summarize a Merchant's Store identity and trust signals (rating, verification) in the discovery feed |
| Product Cards | The primary browsing unit — image, name, price, availability state (per PROD-002) |
| Store Cards | Summarize a single Store's identity, category, and current Open/Closed status (per STORE-003) |
| Cart | Reflects [15-GLOSSARY.md § Order vs. Cart](15-GLOSSARY.md#order-vs-cart) precisely — an unconfirmed, editable selection, never shown with Order-level guarantees (like reserved stock) it doesn't yet have |
| Checkout | Guides the Customer through the Checkout Workflow in [01-PRODUCT.md § Product Workflows](01-PRODUCT.md#product-workflows) step by step, with a persistent order summary |
| Wishlist | A saved-for-later list, distinct from Cart, with no stock reservation implication |
| Reviews | Displays Customer feedback tied to a completed Order, never an unverified review |
| Ratings | A simple, consistent star/score pattern used across Merchant Cards, Store Cards, and Product detail |

## Merchant Dashboard Components

| Component | Purpose |
|---|---|
| Dashboard Widgets | At-a-glance summaries (today's sales, pending orders, low stock) surfaced on the Dashboard home |
| Analytics Cards | Summarize a single metric from [01-PRODUCT.md § Success Metrics](01-PRODUCT.md#success-metrics) with a trend indicator |
| Inventory Tables | Dense, sortable/filterable views of Stock per [13-BUSINESS-RULES.md § Inventory](13-BUSINESS-RULES.md#inventory), with inline low-stock indicators |
| Order Tables | Reflect live Order Status per the Order Lifecycle, filterable by state |
| POS | A deliberately minimal, large-touch-target interface optimized for speed at the counter, with a persistent, unmistakable Offline indicator when operating without connectivity |
| Reports | Structured views matching [13-BUSINESS-RULES.md § Reports](13-BUSINESS-RULES.md#reports) categories (Sales, Inventory, Financial) |

## Rider Components

| Component | Purpose |
|---|---|
| Delivery Queue | A clear, prioritized list of available/assigned Deliveries per DEL-001 |
| Delivery Map | Visualizes pickup/drop-off with a text-based fallback for low-connectivity moments |
| Navigation | Turn-by-turn guidance to pickup/drop-off Addresses |
| Proof of Delivery | Captures the Delivery Completion confirmation per DEL-003, designed for one-handed, quick use |

## Admin Components

| Component | Purpose |
|---|---|
| User Management | Administrator/Super Administrator tooling for Role assignment per RBAC-002 |
| Merchant Management | Approval, Suspension, and Reactivation workflows per MERCH-001/003/004 |
| Audit Logs | A read-only, filterable view of the immutable Audit Log per PLAT-005 |
| Reports | Platform-wide health views per REP-005 |
| System Settings | Platform Policy configuration per PLAT-001, restricted to Super Administrators |

---

## Forms

- **Validation:** validated inline, as close to the moment of input as possible, without being distracting mid-typing.
- **Errors:** every error message states what's wrong and how to fix it — never a generic "invalid input" — and maps to the [04-API.md § Error Handling Standards](04-API.md#error-handling-standards) categories.
- **Success States:** confirmed with a clear, brief visual and/or Toast (see [Component Library](#component-library)), never left ambiguous.

## Notifications

| Type | Usage |
|---|---|
| Toast | Transient confirmation of a completed action |
| Banner | Persistent, page-level notice (e.g., "You are offline — sales will sync when reconnected," directly reflecting [13-BUSINESS-RULES.md § POS-001](13-BUSINESS-RULES.md#pos)) |
| Modal | Reserved for notifications requiring an explicit acknowledgment or decision before proceeding |
| Push | Device-level alerts per [13-BUSINESS-RULES.md § NOTIF-001](13-BUSINESS-RULES.md#notifications), designed to be actionable from the lock screen where relevant (e.g., "New Order received") |

---

## Design Tokens

| Token Category | Examples |
|---|---|
| Color Tokens | `color.primary`, `color.success`, `color.text.primary` — see [Color System](#color-system) |
| Spacing Tokens | `space.1` (4pt) through `space.n`, per [Spacing System](#spacing-system) |
| Typography Tokens | `type.display`, `type.heading.1`–`4`, `type.body`, `type.caption` — see [Typography](#typography) |
| Radius Tokens | `radius.none`–`radius.full` — see [Border Radius System](#border-radius-system) |
| Shadow Tokens | `shadow.raised`, `shadow.overlay`, `shadow.modal` — see [Elevation System](#elevation-system) |
| Animation Tokens | `motion.duration.fast`/`standard`/`slow`, `motion.easing.standard` — see [Motion Design](#motion-design) |

All tokens are named semantically (by purpose, not by raw value) so they can be redefined for [Dark Mode Strategy](#dark-mode-strategy) or future rebrand without touching any component.

## Dark Mode Strategy

Dark Mode is implemented as an alternate value set for the same semantic tokens defined in [Design Tokens](#design-tokens) — never as a parallel, separately maintained set of components. `color.background`, `color.surface`, and `color.text.primary` resolve to different values under Dark Mode while every component references the same token names. This is a direct consequence of the semantic-token decision in [Color System](#color-system): Dark Mode support was designed in from the start, not retrofitted.

### Architecture Decision: Token-Based Dark Mode from Day One

| Aspect | Detail |
|---|---|
| WHY | Retrofitting Dark Mode onto a system built with raw color values is expensive and error-prone; building it in from the start costs nothing extra if tokens are semantic |
| Benefits | Dark Mode ships as a token-value swap, not a component rewrite; consistent behavior across every surface simultaneously |
| Trade-offs | Requires upfront discipline that every component uses tokens, never raw values, from the first screen built |
| Future Evolution | The same mechanism supports any future theme (e.g., a high-contrast accessibility theme) without further architectural change |

---

## Figma Standards

| Aspect | Standard |
|---|---|
| Page Organization | One Figma page per major surface (Consumer, Merchant Dashboard, POS, Rider, Admin), plus a shared Foundations page for tokens/components |
| Naming | Components and layers are named to match this document's terminology exactly (per [15-GLOSSARY.md](15-GLOSSARY.md)) — no ad hoc renaming |
| Variables | Figma Variables mirror the [Design Tokens](#design-tokens) one-to-one, so a token change in Figma and in code are always the same source of truth conceptually |
| Components | Every reusable UI element in [Component Library](#component-library) exists as a Figma component before it exists in code |
| Variants | Component states (Default/Hover/Pressed/Disabled/Loading) are modeled as Figma Variants, not duplicated separate layers |
| Auto Layout | All components use Auto Layout so they resize predictably across the breakpoints in [Responsive Design](#responsive-design) |
| Dev Mode | Design handoff uses Figma Dev Mode with token references visible, so engineers implement against named tokens, never inspected pixel values |

## Storybook Standards

Every component in [Component Library](#component-library) has a corresponding Storybook entry documenting its states, variants, and accessibility behavior — Storybook is the living, testable counterpart to this document's static specification, and a component is not considered complete until both exist and agree.

---

## UI Review Checklist

- [ ] Uses only tokens from [Design Tokens](#design-tokens) — no raw hex, pixel, or arbitrary duration values
- [ ] Matches an existing [Component Library](#component-library) entry, or is proposed as a new one before use
- [ ] Consistent with [Responsive Design](#responsive-design) across Mobile, Tablet, and Desktop
- [ ] Dark Mode renders correctly using the same component (see [Dark Mode Strategy](#dark-mode-strategy))

## UX Review Checklist

- [ ] The flow matches the corresponding journey/workflow in [01-PRODUCT.md § User Journeys](01-PRODUCT.md#user-journeys) or [§ Product Workflows](01-PRODUCT.md#product-workflows)
- [ ] Every state shown corresponds to a real state in [13-BUSINESS-RULES.md § State Machines](13-BUSINESS-RULES.md#state-machines) — no invented or approximate status label
- [ ] Errors are actionable and traceable to [04-API.md § Error Handling Standards](04-API.md#error-handling-standards)
- [ ] The design works for the least technically confident persona relevant to this surface (per [01-PRODUCT.md § User Personas](01-PRODUCT.md#user-personas))

## Accessibility Checklist

- [ ] Meets WCAG 2.2 AA contrast for all text and meaningful UI elements
- [ ] Fully keyboard-operable on desktop surfaces
- [ ] Correct semantic markup/labeling for screen readers
- [ ] Focus is visible and moves predictably
- [ ] Motion respects reduced-motion preference
- [ ] Touch targets meet minimum size on mobile

---

## Future Evolution

- **Design Versioning:** this document is versioned alongside the platform; a breaking change to a token or component's meaning is called out explicitly, never silently redefined.
- **Component Deprecation:** a deprecated component remains documented (marked Deprecated, with its replacement named) until every instance in the product has migrated — mirroring [15-GLOSSARY.md](15-GLOSSARY.md)'s Deprecated Names discipline, never removed from documentation while still in use.
- **Token Evolution:** new tokens are added additively; existing token names are never repurposed to mean something different, since that would silently break every component referencing them.

This Design System evolves the same way every other approved eBalangay document does: additively, deliberately, and only in service of the Mission and Non-Negotiables set out in [00-VISION.md](00-VISION.md) — never redesigned for novelty's sake at the expense of the trust a Philippine MSME places in a consistent, predictable interface.
