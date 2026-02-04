import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '../trpc'
import { projectService } from '@/server/services/project.service'

export const projectRouter = createTRPCRouter({
    create: protectedProcedure
        .input(
            z.object({
                workspaceId: z.string(),
                name: z.string().min(1).max(255),
                description: z.string().optional(),
            })
        )
        .mutation(async ({ input, ctx }) => {
            return projectService.create(
                input.workspaceId,
                input.name,
                ctx.userId,
                input.description
            )
        }),

    list: protectedProcedure
        .input(z.object({ workspaceId: z.string() }))
        .query(async ({ input, ctx }) => {
            return projectService.list(input.workspaceId, ctx.userId)
        }),

    getById: protectedProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ input, ctx }) => {
            return projectService.getById(input.id, ctx.userId)
        }),

    archive: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ input, ctx }) => {
            return projectService.archive(input.id, ctx.userId)
        }),
})
