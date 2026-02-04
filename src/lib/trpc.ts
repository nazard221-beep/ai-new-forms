import { httpBatchLink } from '@trpc/client'
import { createTRPCNext } from '@trpc/next'
import { type AppRouter } from '@/server/trpc/router'
import superjson from 'superjson'

function getBaseUrl() {
    if (typeof window !== 'undefined') return ''
    if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
    return `http://localhost:${process.env.PORT ?? 3000}`
}

export const trpc = createTRPCNext<AppRouter>({
    config() {
        return {
            transformer: superjson,
            links: [
                httpBatchLink({
                    url: `${getBaseUrl()}/api/trpc`,
                    headers() {
                        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
                        return {
                            authorization: token ? `Bearer ${token}` : '',
                        }
                    },
                }),
            ],
        }
    },
    ssr: false,
})
