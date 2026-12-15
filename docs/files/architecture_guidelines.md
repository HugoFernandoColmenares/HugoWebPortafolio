# Architecture Guidelines

This document defines the application architecture, folder structure, routing model, and development standards for the Hugo Colmenares portfolio project. It must be read alongside `docs/files/design_guidelines.md` and kept aligned with the codebase.

---

## 1. Technology Stack

| Layer | Choice |
|-------|--------|
| Framework | Angular 22+ (standalone components) |
| Language | TypeScript (strict mode) |
| Reactivity | Angular Signals (`signal`, `computed`, `effect` where needed) |
| Routing | Angular Router with lazy-loaded standalone components |
| Location strategy | Hash-based routing (`HashLocationStrategy`) |
| Backend / Auth | Supabase (Auth, Postgres, RLS) |
| Environment config | `@ngx-env/builder` with `NG_APP_*` variables |
| Styling | Custom CSS with design tokens; PrimeNG in admin area |
| UI library (admin) | PrimeNG 21 + PrimeIcons (MIT open-source components, no license key) |
| Database migrations | Supabase CLI (`supabase/migrations/`) |

---

## 2. Architectural Style

The project follows a **feature-folder layout** with a shared **core layer**:

- **Core** holds cross-cutting infrastructure (services, models, guards, mappers, config).
- **Feature folders** (`pages`, `auth`, `admin`) hold routable UI and feature-specific presentation logic.
- **Shared** holds reusable presentational components with no business rules.

Design influences:

- **Standalone components** — no NgModules.
- **Lazy loading** — route-level code splitting via `loadComponent`.
- **Facade pattern (auth UI)** — `AuthFacadeService` coordinates auth flows for auth child components.
- **Service layer** — Supabase and domain access isolated in `core/services`.
- **OnPush change detection** — default for new components unless a strong reason exists otherwise.

---

## 3. Folder Structure

```text
src/app/
├── core/
│   ├── config/           # Runtime environment access (app-environment.ts)
│   ├── guards/           # Route guards (authGuard, guestGuard)
│   ├── mappers/          # Row-to-domain mapping (Supabase -> models)
│   ├── models/           # Interfaces and types (single source of truth)
│   └── services/         # All injectable services (ONLY location for services)
├── pages/                # Public views (no authentication required)
│   ├── layout/           # Public shell (header, sidebar, footer, outlet)
│   ├── home/
│   ├── projects/
│   ├── about/
│   └── contact/
├── auth/                 # Authentication UI components only
│   ├── login/
│   ├── register/
│   ├── recovery-password/
│   ├── confirm-register/
│   └── auth.component.*  # Auth layout shell
├── admin/                # Authenticated management area
│   ├── profile/
│   ├── project-creator/  # Parent orchestrator
│   │   ├── table/        # List + actions (view/edit/delete)
│   │   └── form/         # Create/edit/view form
│   └── admin.component.* # Admin layout shell
├── shared/               # Reusable UI building blocks
│   ├── components/       # Generic widgets (button, project-card, tech-badge, etc.)
│   ├── header/
│   ├── sidebar/
│   ├── footer/
│   └── not-found-page/
├── app.routes.ts         # Route definitions
├── app.config.ts         # Global providers
└── app.component.*       # Root outlet
```

Supporting project folders:

```text
supabase/migrations/      # SQL migrations (schema, RLS, triggers)
public/                   # Static assets
src/styles.css            # Global styles and design tokens
mcp/                      # Read-only MCP server for agents (stdio)
docs/files/               # Guideline and backlog markdown
docs/screenshot/          # Review screenshots (not shipped in the app)
```

---

## 4. Layer Responsibilities

### 4.1 Core

**Purpose:** Application infrastructure shared across features.

**Contains:**

- `models/` — All TypeScript interfaces, types, and enums (e.g. `UserProfile`, `Project`, `Role`).
- `services/` — All injectable services (`AuthService`, `SupabaseService`, `TranslationService`, etc.).
- `mappers/` — Pure functions mapping database rows to domain models.
- `guards/` — Route activation logic.
- `config/` — Typed environment access.

**Rules:**

- **Never define interfaces or types inside components or services.** Import from `core/models`.
- **Never create service files outside `core/services`.** Feature folders consume services via `inject()`, they do not define them.
- Services talk to Supabase and external APIs. Components should not call Supabase directly.
- Keep services focused (Single Responsibility). Prefer composing services over god objects.

### 4.2 Pages

**Purpose:** Public-facing views that do not require authentication.

**Contains:** Home, Projects, About, Contact, and the public `LayoutComponent` shell.

**Rules:**

- No route guards on public page routes.
- Page components orchestrate templates and delegate data access to core services.
- Shared UI elements come from `shared/`, not duplicated in each page.

### 4.3 Auth

**Purpose:** Authentication and authorization **UI flows** (login, register, recovery, email confirmation).

**Contains:** Auth layout shell and child route components.

**Rules:**

- **All auth business logic services live in `core/services`** (e.g. `AuthService`, `AuthFacadeService`).
- `AuthFacadeService` is provided at `AuthComponent` level for child auth routes.
- **Auth routes do not use route-level protection.** Login, register, and recovery must remain accessible to guests.
- Optional UX guards (e.g. redirect authenticated users away from login) may be applied at individual child routes when needed, but the auth area itself is open.
- Do not create duplicate `*-page` wrapper components when the feature component already exists.

### 4.4 Admin

**Purpose:** Create, manage, and delete portfolio content (projects/posts) and manage the authenticated user profile.

**Contains:** Admin layout shell, profile, project creator, and future CRUD sub-features.

**Project creator pattern:**

- `ProjectCreatorComponent` (parent) loads data via `PortfolioProjectService`, manages `viewMode` (`list` | `create` | `edit` | `view`), and handles persistence/notifications.
- `ProjectTableComponent` (child) receives `projects`, `loading`, and label objects via `@Input`; emits `addProject`, `viewProject`, `editProject`, and `deleteProject`. It renders the shared `DataTableComponent` and does not own filter or pagination logic.
- `ProjectFormComponent` (child) receives `mode`, `project`, `loading`, and labels via `@Input`; emits `saveProject` and `cancelForm`.
- Child components must not inject Supabase or call `PortfolioProjectService` directly.

**Rules:**

- **Protected by `authGuard`** on the parent `admin` route.
- Unauthenticated users are redirected to `/auth/login`.
- Admin components read/write data through core services only.
- Role-based restrictions (ADMIN vs USER) should be enforced in services/guards when implemented, not scattered in templates.

### 4.5 Shared

**Purpose:** Reusable, dumb/presentational components.

**Rules:**

- No direct Supabase calls.
- Inputs/outputs define the public API.
- Promote to `shared/components/` when a widget is used by two or more features.
- Before creating a new shared component, search for an existing one with similar behavior.

---

## 5. Routing Model

```text
/                         Public layout -> Home
/projects                 Public layout -> Projects
/about                    Public layout -> About
/contact                  Public layout -> Contact (linked from About, not in main nav)

/auth/login               Auth layout -> Login
/auth/register            Auth layout -> Register
/auth/recovery-password   Auth layout -> Recovery
/auth/confirm-register    Auth layout -> Email confirmation

/admin                    Admin layout (authGuard) -> redirect to profile
/admin/profile            Admin layout -> User profile
/admin/project-creator    Admin layout -> Project CRUD (PrimeNG)
```

**Database (portfolio projects):**

- Table: `public.portfolio_projects` (soft delete via `deleted_at`)
- Service: `PortfolioProjectService` in `core/services` (public read + admin CRUD)
- Models: `portfolio-project.model.ts` in `core/models`
- Seed migration: `20260721220000_seed_portfolio_projects.sql`
- RLS: public read for active rows; write restricted to authenticated users with `ADMIN` role

**Rules:**

- Parent routes (`pages` layout, `auth`, `admin`) own the shell; children render in `<router-outlet />`.
- Use `pathMatch: 'full'` only on redirects, never on parent routes with children.
- Wildcard `**` routes render `NotFoundPageComponent` at each feature boundary and at the app root.
- Prefer lazy `loadComponent` for all feature routes.

---

## 6. Data and Supabase

### Environment Variables

Runtime configuration uses `NG_APP_*` keys loaded via `@ngx-env/builder`:

- `NG_APP_SUPABASE_URL`, `NG_APP_SUPABASE_KEY`
- `NG_APP_SITE_URL` (redirect URLs for auth emails)
- Contact and author metadata keys

Local secrets stay in `.env` (gitignored). Commit `.env.example` with placeholder values.

### Database

- Schema changes go through Supabase migrations in `supabase/migrations/`.
- Use `npm run db:push` to apply migrations to the linked remote project.
- Row Level Security (RLS) must be defined for user-facing tables.
- Soft deletes use `deleted_at` where applicable.

### Auth Flow

- Supabase Auth handles credentials, sessions, and email flows.
- Application `users` and `roles` tables extend auth users after email confirmation (trigger-based provisioning).
- `AuthService` maintains `session` and `profile` signals and exposes `whenReady()` for guards.

---

## 7. Component Standards

### Size Limit

A component file (TypeScript + template + styles combined concern) should stay between **200 and 250 lines**. Imports and boilerplate may justify modest flexibility, but brevity is preferred.

### When a Component Grows Too Large

1. Extract presentational sections into **child components** in the same feature folder.
2. If the UI block is reusable across features, move it to **`shared/`**.
3. Move business logic into a **core service** or feature **facade** (auth pattern).
4. Do not split arbitrarily — each child must have a clear single responsibility.

### Before Creating a New Component

1. Search the codebase for an existing component with similar responsibility.
2. Confirm the correct feature folder (`pages`, `auth`, `admin`, `shared`).
3. Confirm models exist in `core/models` (create them there first if needed).
4. Confirm the service layer exists in `core/services`.

### Angular 22+ Practices

- Standalone components with explicit `imports`.
- `ChangeDetectionStrategy.OnPush` for new components.
- Use native control flow (`@if`, `@for`, `@switch`) in templates.
- Prefer `inject()` over constructor injection in new code.
- Use signals for local and shared reactive state.
- Avoid `@Input()`/`@Output()` when a facade service is already provided by a parent shell (auth pattern).
- Lazy-load routes; avoid eager feature imports in `app.config.ts`.

---

## 8. SOLID, DRY, and KISS

### SOLID

| Principle | Application |
|-----------|-------------|
| **S** — Single Responsibility | One reason to change per service/component |
| **O** — Open/Closed | Extend via new components/services, not by editing many files |
| **L** — Liskov Substitution | Shared components honor their input contracts |
| **I** — Interface Segregation | Small, focused models instead of mega-types |
| **D** — Dependency Inversion | Components depend on services/abstractions, not Supabase SDK |

### DRY

- Centralize translations in `TranslationService`.
- Centralize tokens and generic CSS in `styles.css`.
- Centralize types in `core/models`.
- Use mappers once in `core/mappers`.

### KISS

- No unnecessary abstractions (avoid extra wrapper components and redundant facades).
- Prefer plain functions in mappers over class hierarchies.
- Keep templates readable; extract sub-templates into child components when complexity grows.

---

## 9. Internationalization

- All user-visible strings are defined in `TranslationService` with typed keys (`TranslationKey`).
- English is the source-of-truth object (`EN_TRANSLATIONS as const`); Spanish mirrors all keys.
- Templates access copy via `ts.t().key_name` (typed property access, not string indexing).

---

## 10. State Management

| Concern | Owner |
|---------|-------|
| Theme (light/dark) | `ThemeService` |
| Language (en/es) | `TranslationService` |
| Auth session/profile | `AuthService` |
| Auth form UX state | `AuthFacadeService` (scoped to auth layout) |
| Local form state | Component `FormGroup` / signals |

No global state library is used. Signals and services are sufficient for current scope.

---

## 11. Error Handling

- Services throw or return structured results; components display user-friendly messages.
- Auth errors map Supabase `AuthError` messages through the facade with i18n fallback keys.
- Guards fail closed: unauthenticated admin access redirects to login.

---

## 12. Testing and Quality

- Run `npm run build` before completing significant changes.
- Keep bundle size in mind; lazy loading is mandatory for feature areas.
- Linter and compiler errors must be zero before merge.

---

## 13. Documentation Maintenance

After any **significant change** (new feature area, routing change, new service, migration, or design system update):

1. Update `README.md` (executive summary).
2. Update `docs/files/design_guidelines.md` if UI tokens, breakpoints, or CSS rules changed.
3. Update `docs/files/architecture_guidelines.md` if structure, routing, or layer rules changed.

`README.md` is the public-facing summary. Detailed rules live in `docs/files/` and are versioned with the repository.

---

## 14. Security Notes

- Never commit `.env` or Supabase secrets.
- Use RLS on all user data tables.
- Auth redirect URLs must match Supabase dashboard configuration (`/#/auth/...` with hash routing).
- Admin routes must remain behind `authGuard`.

---

## 15. Naming Conventions

| Artifact | Convention | Example |
|----------|------------|---------|
| Components | `kebab-case` folder, `PascalCase` class | `project-card/project-card.component.ts` |
| Services | `kebab-case` file, `PascalCase` + `Service` | `auth.service.ts` |
| Models | `kebab-case` file, `PascalCase` interface | `user.model.ts` -> `UserProfile` |
| Guards | `kebab-case` file, descriptive name | `auth.guard.ts` -> `authGuard` |
| Selectors | `app-` prefix | `app-project-card` |
| CSS blocks | BEM-like kebab-case | `.project-card__title` |

---

## 16. Anti-Patterns (Do Not)

- Defining interfaces inside `.component.ts` or `.service.ts` files.
- Creating `*.service.ts` outside `core/services/`.
- Calling `SupabaseService` directly from templates.
- Duplicating `login-page`, `register-page` wrappers when route components already exist.
- Adding `pathMatch: 'full'` to parent routes that have child routes.
- Hard-coding user-facing strings in HTML templates.
- Placing reusable CSS in a single component file when multiple features need it.
- Putting an Angular service under `mcp/`. The connector is a Node entrypoint, not a feature service.

---

## 17. Agent connector (MCP)

`mcp/server.ts` is a stdio MCP server so other agents can read the public portfolio without scraping the SPA.

- Read tools are overview, project search, and one project by slug. `portfolio_create_draft` is the only write: it inserts `published = false`, `featured = false` and `status = planned`, and only after `MCP_DRAFTS_ENABLED` plus an ADMIN or MODERATOR password. `can_create_drafts()` allows both roles. A MODERATOR insert must stay unpublished. There is no HTTP listener and no service-role key.
- Project rows use the same mapper and `toPublicProject` merge as the public site, including hidden-row filtering. Slugs come from curation, or from the title when a row has none.
- Profile copy comes from `public-copy.ts` and `about-profile.ts`, not from a second biography. The English level in that copy is B1 until the owner confirms a change.
- The server reads `NG_APP_SUPABASE_URL` and `NG_APP_SUPABASE_KEY` from the process environment or from `.env` (publishable key only). It must not log credentials or expose general admin writes, the service-role key, contact-message storage, or auth.
- Cursor launches `node --import tsx mcp/server.ts` from `.cursor/mcp.json`, so the protocol stream is the Node process itself.
- `npm run mcp:check` forwards `NG_APP_*` into the child. When `.env` is present it also checks the file-based path. The smoke test covers the default language, the technology filter, `live_url` on cards, slug suggestions, and a hidden slug.
