import '@/app/globals.css'
import { type AppType } from 'next/app'
import { SessionProvider } from 'next-auth/react'
import { trpc } from '@/lib/trpc'

const MyApp: AppType = ({ Component, pageProps: { session, ...pageProps } }) => {
    return (
        <SessionProvider session={session}>
            <Component {...pageProps} />
        </SessionProvider>
    )
}

export default trpc.withTRPC(MyApp)
