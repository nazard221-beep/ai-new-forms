import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '../trpc'
import { workspaceService } from '@/server/services/workspace.service'

export const workspaceRouter = createTRPCRouter({
    create: protectedProcedure
        .input(
            z.object({
                name: z.string().min(1).max(255),
            })
        )
        .mutation(async ({ input, ctx }) => {
            return workspaceService.create(input.name, ctx.userId)
        }),

    list: protectedProcedure.query(async ({ ctx }) => {
        return workspaceService.listForUser(ctx.userId)
    }),

    getById: protectedProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ input, ctx }) => {
            return workspaceService.getById(input.id, ctx.userId)
        }),
})
