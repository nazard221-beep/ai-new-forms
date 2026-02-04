'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc'

export default function DashboardPage() {
    const router = useRouter()
    const [token, setToken] = useState('')
    const [showNewWorkspace, setShowNewWorkspace] = useState(false)
    const [workspaceName, setWorkspaceName] = useState('')

    useEffect(() => {
        const storedToken = localStorage.getItem('token')
        if (storedToken) {
            setToken(storedToken)
        }
    }, [])

    const { data: workspaces, isLoading, refetch } = trpc.workspace.list.useQuery(undefined, {
        enabled: !!token,
    })

    const createWorkspaceMutation = trpc.workspace.create.useMutation({
        onSuccess: () => {
            setShowNewWorkspace(false)
            setWorkspaceName('')
            refetch()
        },
    })

    const handleCreateWorkspace = (e: React.FormEvent) => {
        e.preventDefault()
        createWorkspaceMutation.mutate({ name: workspaceName })
    }

    return (
        <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Workspaces</h1>
                <p className="text-gray-600">Manage your form workspaces and projects</p>
            </div>

            {isLoading ? (
                <div className="text-center py-12">
                    <p className="text-gray-600">Loading...</p>
                </div>
            ) : workspaces && workspaces.length > 0 ? (
                <div>
                    <div className="flex justify-end mb-6">
                        <button
                            onClick={() => setShowNewWorkspace(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                        >
                            + New Workspace
                        </button>
                    </div>

                    {showNewWorkspace && (
                        <div className="mb-6 p-6 bg-white border rounded-lg shadow-sm">
                            <h3 className="font-semibold mb-4">Create New Workspace</h3>
                            <form onSubmit={handleCreateWorkspace} className="flex gap-3">
                                <input
                                    type="text"
                                    value={workspaceName}
                                    onChange={(e) => setWorkspaceName(e.target.value)}
                                    placeholder="Enter workspace name"
                                    className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    disabled={createWorkspaceMutation.isLoading}
                                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                                >
                                    Create
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowNewWorkspace(false)}
                                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                            </form>
                        </div>
                    )}

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {workspaces.map((workspace) => (
                            <button
                                key={workspace.id}
                                onClick={() => router.push(`/dashboard/workspace/${workspace.id}`)}
                                className="p-6 bg-white border rounded-lg hover:shadow-md transition-shadow text-left"
                            >
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">{workspace.name}</h3>
                                <p className="text-sm text-gray-600 mb-3">@{workspace.slug}</p>
                                <span className="inline-block px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                                    {workspace.role}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white border rounded-lg p-12 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to AI Forms</h2>
                        <p className="text-gray-600 mb-8">
                            Create your first workspace to start building intelligent forms
                        </p>
                        <button
                            onClick={() => setShowNewWorkspace(true)}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-lg"
                        >
                            Create Your First Workspace
                        </button>
                    </div>

                    {showNewWorkspace && (
                        <div className="mt-6 p-6 bg-white border rounded-lg shadow-sm">
                            <h3 className="font-semibold mb-4">Create Workspace</h3>
                            <form onSubmit={handleCreateWorkspace} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Workspace Name
                                    </label>
                                    <input
                                        type="text"
                                        value={workspaceName}
                                        onChange={(e) => setWorkspaceName(e.target.value)}
                                        placeholder="e.g. My Company"
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                        autoFocus
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        disabled={createWorkspaceMutation.isLoading}
                                        className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                                    >
                                        {createWorkspaceMutation.isLoading ? 'Creating...' : 'Create Workspace'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowNewWorkspace(false)}
                                        className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
