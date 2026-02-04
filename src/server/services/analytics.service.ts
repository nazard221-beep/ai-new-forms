import { db } from '@/server/db/client'
import { TRPCError } from '@trpc/server'

export class AnalyticsService {
    async getFormAnalytics(formId: string, userId: string) {
        // Verify form access
        const form = await db.form.findUnique({
            where: { id: formId },
            include: { project: true },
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

        // Get all submissions
        const allSubmissions = await db.formSubmission.findMany({
            where: { formId },
            select: {
                id: true,
                status: true,
                startedAt: true,
                completedAt: true,
                timeToCompleteSeconds: true,
            },
        })

        const totalStarted = allSubmissions.length
        const completedSubmissions = allSubmissions.filter((s) => s.status === 'COMPLETED')
        const totalCompleted = completedSubmissions.length

        // Completion rate
        const completionRate = totalStarted > 0 ? (totalCompleted / totalStarted) * 100 : 0

        // Average time to complete
        const completionTimes = completedSubmissions
            .map((s) => s.timeToCompleteSeconds)
            .filter((t): t is number => t !== null)

        const avgTimeToComplete =
            completionTimes.length > 0
                ? Math.round(completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length)
                : 0

        // Submissions per day (last 30 days)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

        const recentSubmissions = allSubmissions.filter(
            (s) => s.startedAt >= thirtyDaysAgo
        )

        // Group by date
        const submissionsByDate: Record<string, number> = {}
        recentSubmissions.forEach((s) => {
            const date = s.startedAt.toISOString().split('T')[0]
            submissionsByDate[date] = (submissionsByDate[date] || 0) + 1
        })

        const timeline = Object.entries(submissionsByDate)
            .map(([date, count]) => ({ date, count }))
            .sort((a, b) => a.date.localeCompare(b.date))

        return {
            totalStarted,
            totalCompleted,
            completionRate: Math.round(completionRate),
            avgTimeToComplete,
            timeline,
        }
    }

    async getProjectAnalytics(projectId: string, userId: string) {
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

        // Get all forms in project
        const forms = await db.form.findMany({
            where: { projectId },
            select: { id: true },
        })

        const formIds = forms.map((f) => f.id)

        // Get submission count
        const totalSubmissions = await db.formSubmission.count({
            where: {
                formId: { in: formIds },
                status: 'COMPLETED',
            },
        })

        return {
            totalForms: forms.length,
            totalSubmissions,
        }
    }
}

export const analyticsService = new AnalyticsService()
