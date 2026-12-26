# OrbitFlow Frontend

OrbitFlow is a multi-tenant project delivery platform for teams that need to
coordinate internal work and client-facing updates in one workspace. This
repository contains the web frontend.

## What OrbitFlow does

- Separates private team work from client-visible projects and deliverables.
- Organizes work with project boards, timelines, and task management.
- Supports client approvals and tracked deliverable versions.
- Provides organization and workspace roles, audit history, and notifications.
- Includes analytics, time tracking, and billing views.

## Tech stack

- [Next.js 16](https://nextjs.org/) with the App Router
- [React 19](https://react.dev/) and TypeScript
- [Ant Design](https://ant.design/) for UI components
- Redux Toolkit and TanStack Query for client and server state
- Zod for schema validation
- Biome for linting and formatting

## Getting started

### Requirements

- Node.js 20.9 or later
- pnpm 12.29.0 (the version declared in `package.json`)
- A running OrbitFlow API service for authenticated and data-backed features

### Install and run

```powershell
pnpm install

# Copy the example only when you don't already have a local .env file.
if (-not (Test-Path .env)) { Copy-Item .env.example .env }

pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Configure the local `.env` for your API and authentication setup. Common
variables used by the frontend include:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL for the REST API; defaults to `http://localhost:5000/api/v1`. |
| `NEXT_PUBLIC_SOCKET_URL` | Socket.IO server URL; defaults to `http://localhost:5000`. |
| `NEXT_PUBLIC_SITE_URL` | Public site origin used for sitemap and robots metadata. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID, if Google sign-in is enabled. |
| `JWT_ACCESS_SECRET` | Server-side access-token verification secret. |
| `JWT_REFRESH_SECRET` | Server-side refresh-token verification secret. |

Keep real credentials in your local `.env` file or deployment secret store.
Never commit secrets.

## Useful commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server. |
| `pnpm build` | Create a production build. |
| `pnpm start` | Serve the production build. |
| `pnpm lint` | Check the codebase with Biome. |
| `pnpm format` | Format the codebase with Biome. |

## Main routes

- **Public:** `/`, `/features`, `/pricing`, `/about`, `/privacy`
- **Authentication:** `/login`, `/register`, `/forgot-password`,
  `/reset-password`, `/verify-email`, `/verify-reset-otp`, `/accept-invitation`
- **Workspace:** `/dashboard`, `/my-work`, `/projects`, `/workspaces`,
  `/deliverables`, `/notifications`, `/settings`

## Project structure

```text
src/
├── app/          # App Router pages and route metadata
├── components/   # Shared UI, layout, and provider components
├── features/     # Feature areas such as auth, projects, tasks, and billing
├── lib/          # API clients and shared utilities
├── store/        # Redux store and UI state
└── theme/        # Design tokens and theme configuration
```

Feature-specific UI and data access live together under `src/features`. Shared
navigation and other reusable interface pieces live under `src/components`.
