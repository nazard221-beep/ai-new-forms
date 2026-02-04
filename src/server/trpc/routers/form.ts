import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '../trpc'
import { formService } from '@/server/services/form.service'

export const formRouter = createTRPCRouter({
    create: protectedProcedure
        .input(
            z.object({
                projectId: z.string(),
                name: z.string().min(1).max(255),
                description: z.string().optional(),
            })
        )
        .mutation(async ({ input, ctx }) => {
            return formService.create(
                input.projectId,
                input.name,
                ctx.userId,
                input.description
            )
        }),

    list: protectedProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ input, ctx }) => {
            return formService.list(input.projectId, ctx.userId)
        }),

    getById: protectedProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ input, ctx }) => {
            return formService.getById(input.id, ctx.userId)
        }),

    addQuestion: protectedProcedure
        .input(
            z.object({
                formId: z.string(),
                questionText: z.string().min(1),
                questionType: z.enum([
                    'SHORT_TEXT',
                    'LONG_TEXT',
                    'SINGLE_CHOICE',
                    'MULTIPLE_CHOICE',
                    'RATING',
                    'BINARY',
                    'DATE',
                    'NUMBER',
                    'EMAIL',
                    'PHONE',
                    'FILE_UPLOAD',
                ]),
                options: z.any().optional(),
                required: z.boolean().optional(),
            })
        )
        .mutation(async ({ input, ctx }) => {
            return formService.addQuestion(
                input.formId,
                ctx.userId,
                input.questionText,
                input.questionType,
                input.options,
                input.required
            )
        }),

    publish: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ input, ctx }) => {
            return formService.publish(input.id, ctx.userId)
        }),
})
