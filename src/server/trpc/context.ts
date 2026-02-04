import { type CreateNextContextOptions } from '@trpc/server/adapters/next'
import { db } from '@/server/db/client'
import { authService } from '@/server/services/auth.service'

type CreateContextOptions = {
    userId: string | null
}

const createInnerTRPCContext = (opts: CreateContextOptions) => {
    return {
        userId: opts.userId,
        db,
    }
}

export const createTRPCContext = async (opts: CreateNextContextOptions) => {
    const { req } = opts

    // Extract token from Authorization header
    const authHeader = req.headers.authorization
    let userId: string | null = null

    if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.substring(7)
        try {
            const payload = await authService.verifyToken(token)
            userId = payload.userId
        } catch (error) {
            // Invalid token - userId remains null
        }
    }

    return createInnerTRPCContext({
        userId,
    })
}

export type Context = Awaited<ReturnType<typeof createTRPCContext>>
