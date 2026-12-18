# OrbitFlow Frontend — Engineering & AI Agent Guide (`PROJECT_STRUCTURE.md`)

This file is the **single source of truth** for all engineers and AI coding agents working inside `orbitflow-frontend/`.

---

## 1. Tech Stack & Non-Negotiable Rules

| Layer              | Approved Tooling                                                              | Forbidden Alternatives                  |
| ------------------ | ----------------------------------------------------------------------------- | --------------------------------------- |
| Framework          | **Next.js (App Router, `src/`)**, React 19, TypeScript                        | Pages Router, JavaScript files          |
| Package Manager    | **`pnpm`**                                                                    | `npm`, `yarn`, `bun`                    |
| UI Library         | **Ant Design (`antd` + `@ant-design/nextjs-registry` + `@ant-design/icons`)** | Tailwind CSS, MUI, Chakra, shadcn/ui    |
| Design Tokens      | **Stitch-synced tokens** in `src/theme/tokens.ts` & `src/theme/antd-theme.ts` | Hardcoded arbitrary hex colors          |
| Server State       | **TanStack Query (`@tanstack/react-query`)**                                  | Redux, SWR, manual `useEffect` fetching |
| Forms & Validation | **TanStack Form (`@tanstack/react-form`) + `zod`**                            | `react-hook-form`, Formik, Yup          |
| HTTP Client        | **`ofetch`** via `src/lib/api/client.ts`                                      | `axios`, raw unconfigured `fetch`       |
| Linter & Formatter | **Biome (`biome.json`)**                                                      | ESLint, Prettier                        |
| Build Target       | `output: "standalone"` in `next.config.ts`                                    | —                                       |

### Core Engineering Rules

1. **Use `ofetch`, never `axios`**: All HTTP calls must go through `apiClient` in `src/lib/api/client.ts` so `credentials: "include"`, `Authorization`, `x-organization-id`, and `401` refresh-token retry work consistently.
2. **Use TanStack Form + Zod, never `react-hook-form`**: `@tanstack/react-form` v1+ supports Zod directly via Standard Schema (`validators: { onSubmit: mySchema }`).
3. **Use Ant Design synced with Stitch tokens**: Never invent hex colors. Import tokens from `@/theme/tokens` and rely on `ConfigProvider` in `AppProviders`.
4. **Use Biome, never ESLint or Prettier**: No `any` (`noExplicitAny: "error"`), always use `import type` for type-only imports (`useImportType: "error"`), double quotes, semicolons, 2-space indentation.
5. **Keep `src/app/` thin**: Route files (`page.tsx`) should compose feature components from `src/features/<module>/components/` rather than containing business logic or API calls.

---

## 2. Folder Structure & Responsibilities

```text
orbitflow-frontend/
├── PROJECT_STRUCTURE.md            # Single source of truth for team & AI agents
├── .env.example                    # Required public environment variables
├── biome.json                      # Biome linter, formatter & import organizer config
├── next.config.ts                  # Next.js config (output: "standalone")
├── package.json                    # Dependencies and pnpm scripts
└── src/
    ├── app/                        # Next.js App Router routes (thin route shells only)
    │   ├── (auth)/                 # Public auth flows
    │   │   ├── login/
    │   │   ├── register/
    │   │   ├── verify-email/
    │   │   ├── forgot-password/
    │   │   ├── reset-password/
    │   │   └── accept-invitation/
    │   ├── (dashboard)/            # Authenticated Master Shell routes
    │   │   ├── dashboard/          # Command Dashboard
    │   │   ├── my-work/            # Personal task queue
    │   │   ├── portal/             # Client Portal
    │   │   ├── admin/              # Platform Console (SUPER_ADMIN)
    │   │   ├── workspaces/         # Workspaces Directory & Details
    │   │   ├── projects/           # Project Overview, Kanban, Timeline
    │   │   ├── deliverables/       # Client Deliverables & Approvals
    │   │   ├── notifications/      # Notifications Center
    │   │   └── settings/           # Organization Settings & Billing
    │   ├── payment/                # Payment gateway callbacks
    │   │   ├── success/
    │   │   ├── fail/
    │   │   └── cancel/
    │   ├── layout.tsx              # Root layout with Inter + Source Code Pro & AppProviders
    │   ├── globals.css             # Base reset & Stitch surface/foreground CSS variables
    │   └── page.tsx                # Entry page
    │
    ├── components/                 # App-wide shared components (NOT feature-specific)
    │   ├── layout/                 # Master Shell: Sidebar, Header, OrgSwitcher
    │   ├── providers/              # Client providers (AntdRegistry, ConfigProvider, QueryClient)
    │   └── ui/                     # Shared reusable Ant Design wrappers & badges
    │
    ├── features/                   # Self-contained domain modules (primary team workspace)
    │   ├── auth/
    │   ├── organizations/
    │   ├── workspaces/
    │   ├── projects/
    │   ├── tasks/
    │   ├── deliverables/
    │   ├── payments/
    │   └── notifications/
    │       ├── api/                # Feature-specific ofetch API functions
    │       ├── components/         # Feature-specific UI components & forms
    │       ├── hooks/              # Feature-specific TanStack Query/Mutation hooks
    │       ├── schemas/            # Feature-specific Zod schemas
    │       └── types/              # Feature-specific TypeScript interfaces
    │
    ├── hooks/                      # Global reusable React hooks (e.g., useDebounce, useMediaQuery)
    ├── lib/
    │   ├── api/                    # ofetch client, auth/org interceptors, error parser
    │   ├── query/                  # Centralized TanStack Query key factory
    │   └── utils/                  # Pure helpers and formatters (dates, currency, etc.)
    ├── schemas/                    # Shared cross-feature Zod schemas (pagination, IDs)
    ├── types/                      # Global API response & RBAC role types
    ├── constants/                  # Route paths, role enums, status badge maps
    └── theme/                      # Stitch-extracted tokens & Ant Design ThemeConfig
```

---

## 3. Where Everything Lives

| Artifact Type                    | Location                                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Routes / Pages**               | `src/app/<group>/<route>/page.tsx` (thin wrapper rendering a feature component)                |
| **API Functions**                | `src/features/<module>/api/<module>.api.ts` (calling `apiClient` from `@/lib/api/client`)      |
| **Query & Mutation Hooks**       | `src/features/<module>/hooks/use-<name>.ts` (using `queryKeys` from `@/lib/query/query-keys`)  |
| **Global Hooks**                 | `src/hooks/use-<name>.ts`                                                                      |
| **Zod Schemas & Validators**     | `src/features/<module>/schemas/<name>.schema.ts` (or `src/schemas/` if shared across features) |
| **Feature Types**                | `src/features/<module>/types/<module>.types.ts`                                                |
| **Global API / RBAC Types**      | `src/types/api.ts`                                                                             |
| **Feature Components**           | `src/features/<module>/components/<ComponentName>.tsx`                                         |
| **Shared UI / Shell Components** | `src/components/ui/` and `src/components/layout/`                                              |
| **Theme & Tokens**               | `src/theme/tokens.ts` and `src/theme/antd-theme.ts`                                            |

---

## 4. Team Ownership & Git Branch Rules (6-Developer Parallel Workflow)

To allow 6 teammates to build in parallel without merge conflicts:

1. **Feature Isolation**: Each developer works strictly inside their assigned `src/features/<module>/` folder and corresponding `src/app/.../<route>/page.tsx`.
2. **Shared Files Protocol**:
   - Do **not** make uncoordinated edits to `src/theme/`, `src/lib/api/client.ts`, `src/types/api.ts`, or `src/components/layout/`.
   - If you need a new query key in `src/lib/query/query-keys.ts` or a new shared constant, keep the addition scoped to your module's namespace key.
3. **Suggested Module Split**:
   - **Dev 1**: `auth` + `organizations`
   - **Dev 2**: `components/layout` (Master Shell) + `workspaces`
   - **Dev 3**: `projects`
   - **Dev 4**: `tasks`
   - **Dev 5**: `deliverables` + Client Portal (`app/(dashboard)/portal/`)
   - **Dev 6**: `payments` + `notifications` + Admin Console (`app/(dashboard)/admin/`)
4. **Branch Naming**:
   - `feat/<module>-<short-description>` (e.g., `feat/projects-kanban-board`)
   - `fix/<module>-<short-description>` (e.g., `fix/auth-refresh-retry`)
   - `chore/<short-description>` (e.g., `chore/update-query-keys`)
5. **Pull Requests**: Keep PRs focused on a single feature or fix. Rebase on `main` before opening a PR.

---

## 5. Pre-Commit Checklist

Before every commit or PR, run both commands and confirm they pass with zero errors:

```bash
pnpm lint
pnpm build
```

---

## 6. Docker Cheat Sheet

Use Docker for consistent local development (with Windows hot-reload polling enabled) and lightweight standalone production builds:

```bash
# Start local development server on http://localhost:3000
docker compose up --build

# Stop and remove containers
docker compose down

# Run Biome lint/format inside the running dev container
docker compose exec frontend pnpm lint
docker compose exec frontend pnpm lint:fix

# Build the lightweight production image (runner stage)
docker build --target runner -t orbitflow-frontend:prod .
```
