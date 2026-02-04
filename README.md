# AI Forms Platform

Intelligent form builder with AI-powered features.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Database**: PostgreSQL + Prisma ORM
- **API**: tRPC for type-safe APIs
- **Auth**: NextAuth.js
- **Styling**: Tailwind CSS
- **Validation**: Zod

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL 15+
- pnpm (recommended) or npm

### Installation

```bash
# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env

# Update .env with your database credentials
# DATABASE_URL="postgresql://user:password@localhost:5432/ai_forms_dev"

# Generate Prisma client
pnpm db:generate

# Run database migrations
pnpm db:migrate

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Database Commands

```bash
# Generate Prisma client after schema changes
pnpm db:generate

# Create and run a new migration
pnpm db:migrate

# Push schema changes without creating migration (dev only)
pnpm db:push

# Open Prisma Studio (database GUI)
pnpm db:studio
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Auth routes (login, register)
│   ├── dashboard/         # Dashboard routes
│   ├── layout.tsx
│   └── page.tsx
├── pages/                 # Next.js Pages Router (for API routes)
│   └── api/
│       ├── auth/         # NextAuth endpoints
│       └── trpc/         # tRPC endpoints
├── server/               # Backend code
│   ├── db/              # Database client
│   ├── services/        # Business logic
│   ├── trpc/            # tRPC setup & routers
│   └── auth.ts          # NextAuth config
├── lib/                 # Client utilities
│   └── trpc.ts          # tRPC client
└── types/               # TypeScript types
```

## Development Workflow

### Vertical Slice Implementation

This project follows vertical slice architecture. Each feature is implemented end-to-end (DB → Service → API → UI) before moving to the next feature.

**Current Status**: Slice 1 - Authentication & Workspace Setup

### Database Migrations

**IMPORTANT**: All schema changes must go through migrations. Never edit the database manually.

```bash
# Create a new migration
pnpm db:migrate

# The migration name will be auto-generated based on schema changes
```

## Slice 1: Authentication & Workspace Setup

### Features

- [x] User registration
- [x] User login (JWT-based)
- [x] Workspace creation
- [x] Workspace listing
- [x] Protected routes

### API Endpoints

#### Auth
- `auth.register` - Create new user account
- `auth.login` - Authenticate and get JWT token
- `auth.me` - Get current user info

#### Workspace
- `workspace.create` - Create new workspace
- `workspace.list` - List user's workspaces
- `workspace.getById` - Get workspace details

### Testing

```bash
# Type checking
pnpm type-check

# Linting
pnpm lint
```

## Next Steps

After Slice 1 is deployed and validated:

- **Slice 2**: Project Management
- **Slice 3**: Form Builder
- **Slice 4**: Submission Flow
- **Slice 5**: Basic Analytics

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

```
DATABASE_URL=<neon-postgres-url>
NEXTAUTH_URL=<production-url>
NEXTAUTH_SECRET=<generate-secure-secret>
JWT_SECRET=<generate-secure-secret>
```

## Engineering Principles

1. **Vertical Slices**: Ship end-to-end features before expanding
2. **No Dead Code**: Only build what's actively used
3. **Migrations First**: All schema changes via migrations
4. **Type Safety**: Strict TypeScript + tRPC for full-stack safety
5. **Simple First**: Avoid premature optimization

## License

Private - Internal Use Only
