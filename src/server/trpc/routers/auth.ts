import { z } from 'zod'
import { createTRPCRouter, publicProcedure } from '../trpc'
import { authService } from '@/server/services/auth.service'

export const authRouter = createTRPCRouter({
    register: publicProcedure
        .input(
            z.object({
                email: z.string().email(),
                password: z.string().min(8),
                fullName: z.string().min(1),
            })
        )
        .mutation(async ({ input }) => {
            return authService.register(input.email, input.password, input.fullName)
        }),

    login: publicProcedure
        .input(
            z.object({
                email: z.string().email(),
                password: z.string(),
            })
        )
        .mutation(async ({ input }) => {
            return authService.login(input.email, input.password)
        }),

    me: publicProcedure
        .input(z.object({ token: z.string() }))
        .query(async ({ input }) => {
            const payload = await authService.verifyToken(input.token)
            return authService.getCurrentUser(payload.userId)
        }),
})
