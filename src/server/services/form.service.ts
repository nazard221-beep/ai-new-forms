import { db } from '@/server/db/client'
import { TRPCError } from '@trpc/server'

export class FormService {
    async create(projectId: string, name: string, createdBy: string, description?: string) {
        // Verify project access
        const project = await db.project.findUnique({
            where: { id: projectId },
            include: { workspace: true },
        })

        if (!project || project.deletedAt) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'Project not found',
            })
        }

        // Verify user has workspace access
        const membership = await db.workspaceMembership.findUnique({
            where: {
                workspaceId_userId: {
                    workspaceId: project.workspaceId,
                    userId: createdBy,
                },
            },
        })

        if (!membership) {
            throw new TRPCError({
                code: 'FORBIDDEN',
                message: 'No access to this project',
            })
        }

        // Create form in draft status
        const form = await db.form.create({
            data: {
                workspaceId: project.workspaceId,
                projectId,
                name,
                description,
                createdBy,
            },
        })

        return form
    }

    async list(projectId: string, userId: string) {
        // Verify project access
        const project = await db.project.findUnique({
            where: { id: projectId },
        })

        if (!project || project.deletedAt) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'Project not found',
            })
        }

        // Verify workspace access
        const membership = await db.workspaceMembership.findUnique({
            where: {
                workspaceId_userId: {
                    workspaceId: project.workspaceId,
                    userId,
                },
            },
        })

        if (!membership) {
            throw new TRPCError({
                code: 'FORBIDDEN',
                message: 'No access to this project',
            })
        }

        // Return forms (exclude archived)
        const forms = await db.form.findMany({
            where: {
                projectId,
                status: { in: ['DRAFT', 'ACTIVE', 'PAUSED'] },
            },
            orderBy: {
                createdAt: 'desc',
            },
        })

        return forms
    }

    async getById(formId: string, userId: string) {
        const form = await db.form.findUnique({
            where: { id: formId },
            include: {
                questions: {
                    orderBy: { orderIndex: 'asc' },
                },
                project: {
                    include: { workspace: true },
                },
            },
        })

        if (!form) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'Form not found',
            })
        }

        // Verify workspace access
        const membership = await db.workspaceMembership.findUnique({
            where: {
                workspaceId_userId: {
                    workspaceId: form.workspaceId,
                    userId,
                },
            },
        })

        if (!membership) {
            throw new TRPCError({
                code: 'FORBIDDEN',
                message: 'No access to this form',
            })
        }

        return form
    }

    async addQuestion(
        formId: string,
        userId: string,
        questionText: string,
        questionType: string,
        options?: any,
        required = false
    ) {
        // Verify form access
        const form = await this.getById(formId, userId)

        if (form.status !== 'DRAFT') {
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Cannot modify published form',
            })
        }

        // Get max order index
        const lastQuestion = await db.formQuestion.findFirst({
            where: { formId },
            orderBy: { orderIndex: 'desc' },
        })

        const orderIndex = lastQuestion ? lastQuestion.orderIndex + 1 : 0

        // Create question
        const question = await db.formQuestion.create({
            data: {
                formId,
                questionText,
                questionType: questionType as any,
                options,
                required,
                orderIndex,
            },
        })

        return question
    }

    async publish(formId: string, userId: string) {
        // Verify form access
        const form = await this.getById(formId, userId)

        if (form.status === 'ACTIVE') {
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Form already published',
            })
        }

        // Check has questions
        if (form.questions.length === 0) {
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Cannot publish form without questions',
            })
        }

        // Update status
        const updated = await db.form.update({
            where: { id: formId },
            data: {
                status: 'ACTIVE',
                publishedAt: new Date(),
            },
        })

        return updated
    }
}

export const formService = new FormService()
