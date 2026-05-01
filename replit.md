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
- **Backend**: PostgreSQL via Express API (`/api`)
- **API client**: `src/lib/api.ts` — fetch wrapper for all CRUD operations
- **Features**:
  - Dashboard with live stats from DB
  - Room management (Classroom / Lab types)
  - Section management (Semester + custom section name + Room assignment + Lab room)
  - Subject management (Class / Lab types, Core Lab / IPCC Lab, sessions/week, faculty assignment)
  - Faculty management (assign subjects, CRUD)
  - Time slot management (Class / Break / Lunch slots)
  - Conflict-free timetable generation saved to PostgreSQL
  - Print / Save PDF button on Generate page

### API Server (`artifacts/api-server`)
- **Type**: Express API server
- **Preview path**: `/api`
- **Routes**: `/api/rooms`, `/api/sections`, `/api/subjects`, `/api/faculty`, `/api/timeslots`, `/api/timetables`
- **DB schema**: `lib/db/src/schema/` — rooms, sections, subjects, faculty, faculty_subjects (junction), timeslots, timetables
- **Many-to-many**: faculty ↔ subjects via `faculty_subjects` junction table
- **Subject fields**: `code` (UNIQUE), `subjectType` ("Class"|"Lab"), `labType`, `sessionsPerWeek`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
