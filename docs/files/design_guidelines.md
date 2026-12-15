# Design Guidelines

This document defines the visual language, CSS architecture, and responsive rules for the Hugo Colmenares portfolio web application. All contributors must follow these standards to keep the UI consistent, maintainable, and accessible.

---

## 1. Design Principles

- **Mobile-first**: Base styles target small screens first; larger layouts are enhanced through progressive media queries.
- **Token-driven styling**: Hard-coded hex, rgb, and rgba values are allowed **only** in `:root` and `[data-theme="dark"]` token declarations in `src/styles.css`. Component CSS and utility classes must reference tokens (`var(--color-*)`, `var(--gradient-*)`).
- **Clarity over decoration**: The interface prioritizes readability, hierarchy, and predictable interaction patterns.
- **Theme support**: Light and dark modes are first-class. Every new surface, border, and text color must work in both themes.
- **Performance**: Prefer CSS transitions and lightweight animations. Avoid layout thrashing and unnecessary repaints.

---

## 2. Typography

### Font Family

- Primary font: **Inter**, loaded in `src/index.html`.
- Fallback stack: `'Inter', system-ui, -apple-system, sans-serif`.

### Base Scale (62.5% REM Trick)

- `html { font-size: 62.5%; }` so that **1rem = 10px**.
- Default body text: `1.6rem` (16px).
- Headings use responsive `clamp()` values defined globally in `src/styles.css`.

### Heading Scale

| Element | Size rule |
|---------|-----------|
| `h1` | `clamp(3.2rem, 6vw, 5.6rem)` |
| `h2` | `clamp(2.4rem, 4vw, 3.8rem)` |
| `h3` | `clamp(2rem, 3vw, 2.8rem)` |
| `h4` | `2rem` |
| `h5` | `1.8rem` |
| `h6` | `1.6rem` |

### Text Rules

- Body line-height: `1.6` to `1.7`.
- Heading line-height: `1.2`.
- Muted copy uses `.text-muted` or `--color-text-muted`.
- Accent copy uses `.text-accent` or `--color-accent`.
- Gradient emphasis uses `.gradient-text` (accent to indigo gradient).

---

## 3. Design Tokens

All tokens live in `:root` inside `src/styles.css`. Dark mode overrides live under `[data-theme="dark"]`.

### Color Tokens

| Token | Purpose |
|-------|---------|
| `--color-primary` | Primary brand contrast color |
| `--color-accent` | Interactive accent (links, highlights) — cyan `#38bdf8` |
| `--color-accent-dark` | Hover/active accent |
| `--color-accent-2` | Secondary brand accent — magenta `#d946ef` |
| `--color-accent-2-dark` | Hover/active secondary accent |
| `--color-accent-glow` | Focus rings, ambient glows, and blob highlights |
| `--color-on-accent` | Text/icons on accent fills |
| `--color-background` | Page background |
| `--color-surface` | Cards, panels, inputs |
| `--color-surface-2` | Secondary surfaces |
| `--color-text` | Body text |
| `--color-text-muted` | Secondary text |
| `--color-text-heading` | Headings |
| `--color-border` | Borders and dividers |
| `--color-divider` | Subtle separators |
| `--color-success` / `--color-error` / `--color-warning` | Semantic states |
| `--color-scrim` | Overlay backdrops (mobile sidebar) |
| `--color-overlay` | Image overlays on project cards |
| `--color-chip-*` | Hero orbital chips (angular, dotnet, typescript, sql) |
| `--tech-*` | Tech badge brand colors (Angular, .NET, etc.) |
| `--gradient-brand` | Primary CTA fill (cyan → magenta) |
| `--gradient-brand-hover` | Primary CTA hover fill |
| `--gradient-text` | Display titles and logo wordmark |

### Spacing Tokens

Use **`gap` and `padding`** for component spacing. Do not use `margin` for layout, except the global reset (`margin: 0` on `*`) and the `.sr-only` clip offset.

| Token | Value | Pixels (approx.) |
|-------|-------|------------------|
| `--space-xs` | `0.4rem` | 4px |
| `--space-sm` | `1.2rem` | 12px |
| `--space-md` | `2.4rem` | 24px |
| `--space-lg` | `4.8rem` | 48px |
| `--space-xl` | `8rem` | 80px |
| `--space-2xl` | `12rem` | 120px |

### Radius Tokens

| Token | Value |
|-------|-------|
| `--radius-sm` | `0.6rem` |
| `--radius-md` | `1.2rem` |
| `--radius-lg` | `2rem` |
| `--radius-full` | `9999px` |

### Shadow Tokens

| Token | Usage |
|-------|-------|
| `--shadow-sm` | Subtle elevation |
| `--shadow-md` | Cards and dropdowns |
| `--shadow-lg` | Modals and hero elements |
| `--shadow-accent` | Primary call-to-action emphasis |

### Motion Tokens

| Token | Duration |
|-------|----------|
| `--transition-fast` | `0.15s ease` |
| `--transition-base` | `0.25s ease` |
| `--transition-slow` | `0.4s ease` |

### Layout Tokens

| Token | Value | Purpose |
|-------|-------|---------|
| `--header-height` | `6.4rem` | Fixed header height |
| `--sidebar-width` | `30rem` | Mobile sidebar width |
| `--max-width` | `120rem` | Content max width |

---

## 4. Theming

- Theme state is controlled by `ThemeService` and applied via `data-theme` on the root element (`light` | `dark`).
- Never hard-code light-only colors in component styles. Always reference tokens.
- Default theme in `index.html`: `data-theme="dark"` (matches the mockup-first public experience). Users can switch to light via `ThemeService`.
- Semantic state colors (success, error) may use fixed values when paired with `color-mix()` against surface tokens for theme compatibility.

---

## 5. CSS File Architecture

### Global Styles (`src/styles.css`)

`styles.css` is the single source of truth for:

- Design tokens (`:root`, dark theme overrides)
- Base reset and element defaults (`html`, `body`, headings, links, buttons)
- **Generic utility classes** reused across multiple features
- **Generic layout primitives** reused across multiple features
- **Generic UI patterns** reused across multiple features (buttons, sections, alerts)
- Shared keyframe animations used in more than one component

### Component Styles (`*.component.css`)

Component stylesheets must contain **only**:

- Styles scoped to that component's DOM (BEM block prefix matching the component)
- Media queries that adjust that component's layout or visibility
- Keyframes used exclusively by that component

### Promotion Rule (DRY)

If a class, mixin-like pattern, or animation is used in **two or more components**, move it to `src/styles.css` as a generic class.

Examples of generic classes that belong in `styles.css`:

- `.container`
- `.section`
- `.btn-primary`, `.btn-outline`
- `.gradient-text`
- `.logo-bracket`
- `.text-muted`, `.text-center`, `.sr-only`
- `.animate-fade-in-up`
- `.icon-btn`
- `.form-field`, `.form-input`, `.spinner`, `.alert`

Examples that stay in component CSS:

- `.hero__blob--1`
- `.auth-layout__panel--brand`
- `.admin-layout__nav-link--active`
- `.profile__avatar`

### Naming Convention

Use **BEM-inspired** naming:

```
.block {}
.block__element {}
.block__element--modifier {}
```

- Block name reflects the component or feature (`hero`, `header`, `auth-form`).
- Avoid generic class names like `.title` or `.wrapper` inside component CSS without a block prefix.
- Do not nest more than three levels in selectors unless required for specificity.

---

## 6. Layout System

### Page Shell (Public Pages)

Public routes render inside `LayoutComponent`:

- Fixed header (`HeaderComponent`)
- Scrollable main content area (`.main-content`)
- Footer (`FooterComponent`)
- Mobile sidebar overlay (`SidebarComponent`)

### Auth Shell

Auth routes render inside `AuthComponent`:

- Two-column grid (brand panel + form panel) on desktop
- Single-column form on mobile (brand panel hidden below `900px`)

### Admin Shell

Admin routes render inside `AdminComponent`:

- Fixed sidebar navigation on desktop
- Stacked sidebar + content on mobile (breakpoint `900px`)

### Content Width

- Use `.container` for centered content. Horizontal centering uses padding (`calc((100% - var(--max-width)) / 2)`), not margin. About/Contact add `.section--narrow` (90rem).
- Horizontal padding in scroll areas typically uses `2rem` on public pages.

---

## 7. Responsive Breakpoints

Standard breakpoints for this project:

| Breakpoint | Target | Typical usage |
|------------|--------|---------------|
| `max-width: 640px` | Small phones | Stack actions, reduce padding |
| `max-width: 768px` | Phones / small tablets | Hide desktop nav, show hamburger |
| `min-width: 769px` | Tablet and up | Hide mobile sidebar overlay |
| `max-width: 900px` | Tablet portrait | Collapse multi-column auth/admin layouts |
| `max-width: 700px` | Medium narrow | About page grid stacking |

When adding new breakpoints, prefer the values above before introducing new ones. Document any new breakpoint in this file.

### Responsive Rules

1. Touch targets must be at least `44px` (4.4rem) tall on mobile.
2. Typography scales down through `clamp()` before adding breakpoint overrides.
3. Multi-column grids must collapse to a single column on narrow viewports.
4. Decorative background blobs may be reduced or hidden on mobile to improve performance.
5. Navigation must remain usable without horizontal scrolling.

---

## 8. Component UI Patterns

### Icon Buttons

The `.icon-btn` class in `styles.css` provides a shared 4.4rem square button with border, surface-2 background, and accent hover. Use it for any square icon-only control (theme toggle, hamburger, social links, carousel nav, close/dismiss). Combine with a component-specific class when additional overrides are needed (e.g. `.icon-btn.header__hamburger`).

### Buttons

Primary and outline buttons are global classes (target location: `styles.css`):

- `.btn-primary` — gradient fill, white text, accent shadow on hover
- `.btn-outline` — transparent background, accent border

Disabled states must reduce opacity and disable pointer interaction.

### Forms (Auth and Admin)

Shared form patterns live in feature-level shared CSS when scoped to one feature area (e.g. `auth-shared.css` for auth forms). If reused outside auth, promote controls to `styles.css`.

Standard form tokens:

- Input padding: `1.2rem 1.4rem`
- Input radius: `--radius-md`
- Focus ring: `box-shadow: 0 0 0 3px var(--color-accent-glow)`
- Error border: `var(--color-error)`

### Cards and Panels

- Background: `--color-surface`
- Border: `1px solid var(--color-border)`
- Radius: `--radius-lg` for large panels, `--radius-md` for compact cards
- Shadow: `--shadow-sm` default, `--shadow-md` on hover when interactive

### Alerts

- Error: red border and tinted background via `color-mix()`
- Success: green border and tinted background via `color-mix()`

---

## 9. Motion and Animation

Global animations in `styles.css`:

- `fadeInUp` — entry animation (`.animate-fade-in-up`)
- `fadeIn` — opacity fade
- `pulse-glow` — accent glow pulse

Component-specific animations (e.g. `blobFloat`, `auth-spin`, `profile-spin`) remain in their component CSS files.

### Background Noise Overlay

A subtle film-grain static effect is applied via a `::before` pseudo-element on the three layout shells (`.main-content`, `.auth-layout`, `.admin-layout`). It uses an inline SVG `feTurbulence` filter at 4 percent opacity with `mix-blend-mode: overlay` and `pointer-events: none`. The overlay is fixed-positioned behind all content (`z-index: 0`; children are promoted to `z-index: 1`), so images and interactive elements render cleanly above it. The effect is disabled under `prefers-reduced-motion: reduce`.

Animation guidelines:

- Respect `prefers-reduced-motion` when adding new motion (recommended enhancement).
- Keep durations under `0.6s` for UI feedback.
- Use `--transition-fast` for hover/focus states.

---

## 10. Accessibility

- All icon-only buttons require `aria-label`.
- Form inputs must have associated `<label>` elements with `for` / `id` pairing.
- Error messages use `role="alert"` where appropriate.
- Loading states use `aria-live="polite"`.
- Use `.sr-only` for visually hidden but screen-reader-accessible text.
- Public layout includes a `.skip-link` that focuses `#main-content` (do not rely on hash hrefs because the app uses hash routing).
- Use `.skeleton` for loading placeholders on public lists.
- Maintain sufficient color contrast in both light and dark themes.

---

## 11. Icons and Media

- Inline SVG icons are preferred for theme-aware coloring (`stroke="currentColor"`).
- Images must include meaningful `alt` text.
- Avatar placeholders may use initials inside a gradient circle (admin profile pattern).

---

## 12. Internationalization and Copy

- All user-facing strings come from `TranslationService` keys, not hard-coded template text (except brand name fragments where intentional).
- Layout must tolerate longer Spanish strings without breaking (flexible widths, no fixed text containers).

---

## 13. Checklist for New UI Work

Before submitting UI changes, confirm:

1. Tokens are used instead of raw hex values (except semantic reds/greens).
2. Styles shared by multiple components are in `styles.css`.
3. Component CSS contains only component-specific rules and media queries.
4. Light and dark themes were tested.
5. Mobile, tablet, and desktop layouts were tested.
6. Focus and hover states are visible.
7. New generic classes are documented in this file if they are added to `styles.css`.

---

## 14. Known Refactoring Targets

Shared buttons, form controls, alerts, and spinners now live in `src/styles.css`. Auth templates should keep using those global classes (`btn-primary`, `form-input`, `form-field`, `spinner`) instead of duplicating them in `auth-shared.css`.

When adding UI, check `styles.css` first. If a pattern is already used in two components, promote it there rather than copying component CSS.

---

## 15. PrimeNG (Admin Area)

PrimeNG is used **only in authenticated admin features** (project creator). Public pages remain custom CSS.

### Setup

- Packages: `primeng@21`, `@primeuix/themes`, `primeicons`, `@angular/cdk`
- Use **PrimeNG 21** (not v22+) to avoid PrimeUI commercial license checks in the admin UI
- Provider: `providePrimeNG()` in `app.config.ts`
- Preset: Aura customized in `core/config/prime-theme.config.ts`
- Dark mode: synced via `darkModeSelector: '[data-theme="dark"]'`
- Icons: `@import 'primeicons/primeicons.css'` in `styles.css`

### Usage Rules

- Import PrimeNG components individually per feature (tree-shaking).
- Do not use paid PrimeNG templates, blocks, or licensed UI kits.
- Do not configure PrimeUI commercial license keys; the project uses PrimeNG 21 MIT components only.
- Wrap PrimeNG layout tweaks in component-scoped BEM classes (e.g. `.project-table__wrapper`).
- Keep portfolio design tokens as the source of truth; PrimeNG preset accent aligns with `--color-accent`.
- Admin tables must remain usable on mobile via horizontal scroll wrappers and stacked toolbars where needed.
