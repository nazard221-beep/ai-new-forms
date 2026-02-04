'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc'

export default function WorkspacePage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const [token, setToken] = useState('')
    const [showNewProject, setShowNewProject] = useState(false)
    const [projectName, setProjectName] = useState('')
    const [projectDescription, setProjectDescription] = useState('')

    useEffect(() => {
        const storedToken = localStorage.getItem('token')
        if (storedToken) {
            setToken(storedToken)
        }
    }, [])

    const { data: workspace } = trpc.workspace.getById.useQuery(
        { id: params.id },
        { enabled: !!token }
    )

    const { data: projects, refetch } = trpc.project.list.useQuery(
        { workspaceId: params.id },
        { enabled: !!token }
    )

    const createProjectMutation = trpc.project.create.useMutation({
        onSuccess: () => {
            setShowNewProject(false)
            setProjectName('')
            setProjectDescription('')
            refetch()
        },
    })

    const archiveMutation = trpc.project.archive.useMutation({
        onSuccess: () => {
            refetch()
        },
    })

    const handleCreateProject = (e: React.FormEvent) => {
        e.preventDefault()
        createProjectMutation.mutate({
            workspaceId: params.id,
            name: projectName,
            description: projectDescription || undefined,
        })
    }

    const handleArchive = (projectId: string, e: React.MouseEvent) => {
        e.stopPropagation()
        if (confirm('Archive this project?')) {
            archiveMutation.mutate({ id: projectId })
        }
    }

    return (
        <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {workspace?.name || 'Loading...'}
                </h1>
                <p className="text-gray-600">@{workspace?.slug}</p>
            </div>

            {projects && projects.length > 0 ? (
                <div>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-gray-900">Projects</h2>
                        <button
                            onClick={() => setShowNewProject(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                        >
                            + New Project
                        </button>
                    </div>

                    {showNewProject && (
                        <div className="mb-6 p-6 bg-white border rounded-lg shadow-sm">
                            <h3 className="font-semibold mb-4">Create New Project</h3>
                            <form onSubmit={handleCreateProject} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Project Name
                                    </label>
                                    <input
                                        type="text"
                                        value={projectName}
                                        onChange={(e) => setProjectName(e.target.value)}
                                        placeholder="e.g. Customer Feedback"
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                        autoFocus
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description (optional)
                                    </label>
                                    <textarea
                                        value={projectDescription}
                                        onChange={(e) => setProjectDescription(e.target.value)}
                                        placeholder="Describe your project"
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        rows={3}
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        disabled={createProjectMutation.isLoading}
                                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                                    >
                                        {createProjectMutation.isLoading ? 'Creating...' : 'Create Project'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowNewProject(false)}
                                        className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {projects.map((project) => (
                            <div
                                key={project.id}
                                onClick={() => router.push(`/dashboard/project/${project.id}`)}
                                className="p-6 bg-white border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                            >
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">{project.name}</h3>
                                {project.description && (
                                    <p className="text-sm text-gray-600 mb-4">{project.description}</p>
                                )}
                                <button
                                    onClick={(e) => handleArchive(project.id, e)}
                                    className="text-sm text-red-600 hover:text-red-800"
                                >
                                    Archive
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white border rounded-lg p-12 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">No projects yet</h2>
                        <p className="text-gray-600 mb-8">
                            Create your first project to organize your forms
                        </p>
                        <button
                            onClick={() => setShowNewProject(true)}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-lg"
                        >
                            Create Your First Project
                        </button>
                    </div>

                    {showNewProject && (
                        <div className="mt-6 p-6 bg-white border rounded-lg shadow-sm">
                            <h3 className="font-semibold mb-4">Create Project</h3>
                            <form onSubmit={handleCreateProject} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Project Name
                                    </label>
                                    <input
                                        type="text"
                                        value={projectName}
                                        onChange={(e) => setProjectName(e.target.value)}
                                        placeholder="e.g. Customer Feedback"
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                        autoFocus
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description (optional)
                                    </label>
                                    <textarea
                                        value={projectDescription}
                                        onChange={(e) => setProjectDescription(e.target.value)}
                                        placeholder="Describe your project"
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        rows={3}
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        disabled={createProjectMutation.isLoading}
                                        className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                                    >
                                        {createProjectMutation.isLoading ? 'Creating...' : 'Create Project'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowNewProject(false)}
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
