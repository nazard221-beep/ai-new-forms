'use client'

import { trpc } from '@/lib/trpc'

export function TRPCProvider({ children }: { children: React.ReactNode }) {
    return children
}

export const TRPCWrapper = trpc.withTRPC(TRPCProvider)
