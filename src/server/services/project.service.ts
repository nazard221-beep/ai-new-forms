import { db } from '@/server/db/client'
import { TRPCError } from '@trpc/server'

export class ProjectService {
    async create(workspaceId: string, name: string, createdBy: string, description?: string) {
        // Verify user has access to workspace
        const membership = await db.workspaceMembership.findUnique({
            where: {
                workspaceId_userId: {
                    workspaceId,
                    userId: createdBy,
                },
            },
        })

        if (!membership) {
            throw new TRPCError({
                code: 'FORBIDDEN',
                message: 'No access to this workspace',
            })
        }

        // Create project
        const project = await db.project.create({
            data: {
                workspaceId,
                name,
                description,
                createdBy,
            },
        })

        return project
    }

    async list(workspaceId: string, userId: string) {
        // Verify access
        const membership = await db.workspaceMembership.findUnique({
            where: {
                workspaceId_userId: {
                    workspaceId,
                    userId,
                },
            },
        })

        if (!membership) {
            throw new TRPCError({
                code: 'FORBIDDEN',
                message: 'No access to this workspace',
            })
        }

        // Return active projects only
        const projects = await db.project.findMany({
            where: {
                workspaceId,
                status: 'ACTIVE',
                deletedAt: null,
            },
            orderBy: {
                createdAt: 'desc',
            },
        })

        return projects
    }

    async getById(projectId: string, userId: string) {
        const project = await db.project.findUnique({
            where: { id: projectId },
            include: {
                workspace: true,
            },
        })

        if (!project || project.deletedAt) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'Project not found',
            })
        }

        // Verify access to workspace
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

        return project
    }

    async archive(projectId: string, userId: string) {
        const project = await this.getById(projectId, userId)

        // Update status to archived
        const updated = await db.project.update({
            where: { id: projectId },
            data: {
                status: 'ARCHIVED',
                archivedAt: new Date(),
            },
        })

        return updated
    }
}

export const projectService = new ProjectService()
