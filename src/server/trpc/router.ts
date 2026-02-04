import { createTRPCRouter } from './trpc'
import { authRouter } from './routers/auth'
import { workspaceRouter } from './routers/workspace'
import { projectRouter } from './routers/project'
import { formRouter } from './routers/form'
import { submissionRouter } from './routers/submission'
import { analyticsRouter } from './routers/analytics'

export const appRouter = createTRPCRouter({
    auth: authRouter,
    workspace: workspaceRouter,
    project: projectRouter,
    form: formRouter,
    submission: submissionRouter,
    analytics: analyticsRouter,
})

export type AppRouter = typeof appRouter
