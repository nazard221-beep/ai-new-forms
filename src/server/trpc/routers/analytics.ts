import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '../trpc'
import { analyticsService } from '@/server/services/analytics.service'

export const analyticsRouter = createTRPCRouter({
    getFormAnalytics: protectedProcedure
        .input(z.object({ formId: z.string() }))
        .query(async ({ input, ctx }) => {
            return analyticsService.getFormAnalytics(input.formId, ctx.userId)
        }),

    getProjectAnalytics: protectedProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ input, ctx }) => {
            return analyticsService.getProjectAnalytics(input.projectId, ctx.userId)
        }),
})
