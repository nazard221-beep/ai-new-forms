import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { TRPCWrapper } from '@/components/providers/trpc-provider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'AI Forms - Intelligent Form Builder',
    description: 'AI-powered form creation and submission platform',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <TRPCWrapper>{children}</TRPCWrapper>
            </body>
        </html>
    )
}
