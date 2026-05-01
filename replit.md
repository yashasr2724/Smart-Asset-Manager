# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Smart Timetable Generator (`artifacts/smart-timetable`)
- **Type**: React + Vite web app
- **Preview path**: `/` (root)
- **Storage**: LocalStorage only (no backend required)
- **Features**:
  - Dashboard with stats overview
  - Room management (Classroom / Lab types)
  - Section management (Semester + Section + Room assignment, prevents duplicate room assignment)
  - Subject management (Class / Lab types, Core Lab / IPCC Lab, faculty assignment)
  - Faculty management (assign subjects, CRUD)
  - Time slot management (Class / Break slots, sorted order)
  - Conflict-free timetable generation (no faculty conflicts, no room conflicts, labs use 2 consecutive slots, break slots excluded)
- **LocalStorage keys**: `rooms`, `sections`, `subjects`, `faculty`, `timeslots`, `timetable`

### API Server (`artifacts/api-server`)
- **Type**: Express API server
- **Preview path**: `/api`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
