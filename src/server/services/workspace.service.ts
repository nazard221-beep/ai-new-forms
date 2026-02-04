import { db } from '@/server/db/client'
import { TRPCError } from '@trpc/server'

export class WorkspaceService {
    private generateSlug(name: string): string {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
    }

    async create(name: string, ownerId: string) {
        const slug = this.generateSlug(name)

        // Check if slug exists
        const existing = await db.workspace.findUnique({
            where: { slug },
        })

        if (existing) {
            // Append random suffix if slug exists
            const randomSuffix = Math.random().toString(36).substring(2, 6)
            const uniqueSlug = `${slug}-${randomSuffix}`

            return this.createWithSlug(name, uniqueSlug, ownerId)
        }

        return this.createWithSlug(name, slug, ownerId)
    }

    private async createWithSlug(name: string, slug: string, ownerId: string) {
        // Create workspace and owner membership in transaction
        const workspace = await db.$transaction(async (tx) => {
            const ws = await tx.workspace.create({
                data: {
                    name,
                    slug,
                    ownerId,
                },
            })

            await tx.workspaceMembership.create({
                data: {
                    workspaceId: ws.id,
                    userId: ownerId,
                    role: 'OWNER',
                    acceptedAt: new Date(),
                },
            })

            return ws
        })

        return workspace
    }

    async listForUser(userId: string) {
        const memberships = await db.workspaceMembership.findMany({
            where: {
                userId,
                workspace: {
                    deletedAt: null,
                },
            },
            include: {
                workspace: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        })

        return memberships.map(m => ({
            ...m.workspace,
            role: m.role,
        }))
    }

    async getById(workspaceId: string, userId: string) {
        // Verify user has access
        const membership = await db.workspaceMembership.findUnique({
            where: {
                workspaceId_userId: {
                    workspaceId,
                    userId,
                },
            },
            include: {
                workspace: true,
            },
        })

        if (!membership || membership.workspace.deletedAt) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'Workspace not found',
            })
        }

        return {
            ...membership.workspace,
            role: membership.role,
        }
    }

    async hasAccess(workspaceId: string, userId: string): Promise<boolean> {
        const membership = await db.workspaceMembership.findUnique({
            where: {
                workspaceId_userId: {
                    workspaceId,
                    userId,
                },
            },
            include: {
                workspace: {
                    select: {
                        deletedAt: true,
                    },
                },
            },
        })

        return membership !== null && membership.workspace.deletedAt === null
    }
}

export const workspaceService = new WorkspaceService()
