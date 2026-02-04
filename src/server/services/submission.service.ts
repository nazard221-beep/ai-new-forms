import { db } from '@/server/db/client'
import { TRPCError } from '@trpc/server'

export class SubmissionService {
    async startSubmission(formId: string, respondentEmail?: string) {
        // Verify form exists and is active
        const form = await db.form.findUnique({
            where: { id: formId },
            include: { questions: true },
        })

        if (!form) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'Form not found',
            })
        }

        if (form.status !== 'ACTIVE') {
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Form is not active',
            })
        }

        // Create submission
        const submission = await db.formSubmission.create({
            data: {
                workspaceId: form.workspaceId,
                formId,
                respondentEmail,
                status: 'DRAFT',
            },
        })

        return { submission, form }
    }

    async saveResponse(
        submissionId: string,
        questionId: string,
        responseValue?: string,
        responseJson?: any
    ) {
        // Verify submission exists and is in draft
        const submission = await db.formSubmission.findUnique({
            where: { id: submissionId },
        })

        if (!submission) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'Submission not found',
            })
        }

        if (submission.status !== 'DRAFT') {
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Cannot modify completed submission',
            })
        }

        // Upsert response
        const response = await db.submissionResponse.upsert({
            where: {
                submissionId_questionId: {
                    submissionId,
                    questionId,
                },
            },
            create: {
                submissionId,
                questionId,
                responseValue,
                responseJson,
            },
            update: {
                responseValue,
                responseJson,
            },
        })

        return response
    }

    async completeSubmission(submissionId: string) {
        const submission = await db.formSubmission.findUnique({
            where: { id: submissionId },
            include: {
                form: {
                    include: { questions: true },
                },
                responses: true,
            },
        })

        if (!submission) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'Submission not found',
            })
        }

        if (submission.status !== 'DRAFT') {
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Submission already completed',
            })
        }

        // Check required questions
        const requiredQuestions = submission.form.questions.filter((q) => q.required)
        const answeredQuestionIds = submission.responses.map((r) => r.questionId)

        for (const question of requiredQuestions) {
            if (!answeredQuestionIds.includes(question.id)) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: `Required question not answered: ${question.questionText}`,
                })
            }
        }

        // Calculate time to complete
        const startedAt = submission.startedAt
        const completedAt = new Date()
        const timeToCompleteSeconds = Math.floor(
            (completedAt.getTime() - startedAt.getTime()) / 1000
        )

        // Update submission
        const updated = await db.formSubmission.update({
            where: { id: submissionId },
            data: {
                status: 'COMPLETED',
                completedAt,
                timeToCompleteSeconds,
            },
        })

        return updated
    }

    async getSubmission(submissionId: string) {
        const submission = await db.formSubmission.findUnique({
            where: { id: submissionId },
            include: {
                form: {
                    include: { questions: true },
                },
                responses: true,
            },
        })

        if (!submission) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'Submission not found',
            })
        }

        return submission
    }
}

export const submissionService = new SubmissionService()
