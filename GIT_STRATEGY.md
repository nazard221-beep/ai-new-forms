# Git Strategy — MVP Phase

## Branch Model

```
main (production-ready only)
└── develop (integration branch)
    └── feature/slice-N (active development)
```

## Commit Structure

**Format**: `<type>: <description>`

**Types**:
- `feat` - New feature (Slice implementation)
- `fix` - Bug fix
- `db` - Database schema/migration changes
- `refactor` - Code restructure (requires approval)
- `docs` - Documentation only

**Examples**:
```
feat: slice-1 user authentication
db: add workspace memberships table
fix: workspace slug generation collision
```

## Current State

**Branch**: `main`
**Last Commit**: `foundation: slice-1 project bootstrap`

## Before Slice 2

**Required commits**:
1. `feat: slice-1 auth complete` (after validation passes)
2. `db: verify schema integrity` (Prisma check)

**Safety rules**:
- No direct commits to `main` after Slice 1 ships
- Create `develop` branch for Slice 2+
- Database changes require migration file in commit
- Never commit `.env` (already in `.gitignore`)

## Deployment Readiness

**Slice 1 → Vercel**:
```bash
git checkout -b deploy/slice-1
git push origin deploy/slice-1
# Connect to Vercel, set env vars, deploy
```

**Required env vars in Vercel**:
- `DATABASE_URL` (Neon connection)
- `NEXTAUTH_SECRET` (generate new)
- `JWT_SECRET` (generate new)
- `NEXTAUTH_URL` (Vercel URL)
