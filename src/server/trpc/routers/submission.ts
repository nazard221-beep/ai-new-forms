import { z } from 'zod'
import { createTRPCRouter, publicProcedure } from '../trpc'
import { submissionService } from '@/server/services/submission.service'

export const submissionRouter = createTRPCRouter({
    start: publicProcedure
        .input(
            z.object({
                formId: z.string(),
                respondentEmail: z.string().email().optional(),
            })
        )
        .mutation(async ({ input }) => {
            return submissionService.startSubmission(input.formId, input.respondentEmail)
        }),

    saveResponse: publicProcedure
        .input(
            z.object({
                submissionId: z.string(),
                questionId: z.string(),
                responseValue: z.string().optional(),
                responseJson: z.any().optional(),
            })
        )
        .mutation(async ({ input }) => {
            return submissionService.saveResponse(
                input.submissionId,
                input.questionId,
                input.responseValue,
                input.responseJson
            )
        }),

    complete: publicProcedure
        .input(z.object({ submissionId: z.string() }))
        .mutation(async ({ input }) => {
            return submissionService.completeSubmission(input.submissionId)
        }),

    get: publicProcedure
        .input(z.object({ submissionId: z.string() }))
        .query(async ({ input }) => {
            return submissionService.getSubmission(input.submissionId)
        }),
})
