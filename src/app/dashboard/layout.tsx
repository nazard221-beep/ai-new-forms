'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const pathname = usePathname()
    const [token, setToken] = useState('')

    useEffect(() => {
        const storedToken = localStorage.getItem('token')
        if (!storedToken) {
            router.push('/login')
        } else {
            setToken(storedToken)
        }
    }, [router])

    const handleLogout = () => {
        localStorage.removeItem('token')
        router.push('/')
    }

    if (!token) return null

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-8">
                            <button
                                onClick={() => router.push('/dashboard')}
                                className="text-xl font-bold text-gray-900 hover:text-gray-700"
                            >
                                AI Forms
                            </button>
                            {pathname !== '/dashboard' && (
                                <button
                                    onClick={() => router.push('/dashboard')}
                                    className="text-sm text-gray-600 hover:text-gray-900"
                                >
                                    ← Back to Dashboard
                                </button>
                            )}
                        </div>
                        <button
                            onClick={handleLogout}
                            className="text-sm text-gray-600 hover:text-gray-900"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main>{children}</main>
        </div>
    )
}
