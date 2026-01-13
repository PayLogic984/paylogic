# Финансиски калкулатори - Financial Calculator Application

## Overview

This is a web-based financial calculator application built for Macedonian users. It provides four main calculator tools:

1. **Credit Calculator** - Calculate loan payments with fixed/variable rates, amortization tables, and promotional periods
2. **Investment Calculator** - Project future value of investments with compound interest visualization
3. **Refinance Calculator** - Compare current bank loans vs new bank offers to determine if refinancing is worthwhile
4. **Leasing Calculator** - Calculate vehicle/equipment leasing payments with down payment and residual value options

The application stores calculation history in a PostgreSQL database and displays results with interactive charts using Recharts.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state, local React useState for form inputs
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Charts**: Recharts for data visualization (pie charts, area charts)
- **Build Tool**: Vite with custom path aliases (@/, @shared/, @assets/)

**Key Design Patterns**:
- Page components live in `client/src/pages/`
- Reusable UI components in `client/src/components/ui/`
- Custom hooks in `client/src/hooks/`
- All calculators share common Layout and ResultCard components

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Pattern**: REST endpoints defined in `shared/routes.ts` with Zod validation
- **Database ORM**: Drizzle ORM with PostgreSQL

**Key Files**:
- `server/index.ts` - Express server setup with logging middleware
- `server/routes.ts` - API route handlers
- `server/storage.ts` - Database access layer using repository pattern
- `server/db.ts` - Database connection pool

### Data Storage
- **Database**: PostgreSQL (connection via DATABASE_URL environment variable)
- **Schema Location**: `shared/schema.ts`
- **Migrations**: Drizzle Kit with output to `./migrations/`

**Schema Design**:
- Single `calculations` table stores all calculator types
- Uses JSONB columns for flexible `inputs` and `results` storage
- Type field distinguishes between credit, investment, refinance, leasing

### Shared Code
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts` - Drizzle table definitions and Zod schemas
- `routes.ts` - API contract definitions with input/output types

## External Dependencies

### Database
- **PostgreSQL** - Primary data store, configured via `DATABASE_URL` environment variable
- **Drizzle ORM** - Type-safe database queries
- **connect-pg-simple** - Session storage (available but not currently used)

### UI Components
- **shadcn/ui** - Radix-based component primitives
- **Recharts** - Financial data visualization
- **Lucide React** - Icon library

### Build & Development
- **Vite** - Development server and production bundling
- **esbuild** - Server-side bundling for production
- **Replit plugins** - Dev banner, cartographer, runtime error overlay (development only)

### Validation
- **Zod** - Schema validation for API inputs and database inserts
- **drizzle-zod** - Automatic Zod schema generation from Drizzle tables