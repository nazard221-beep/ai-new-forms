'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc'

export default function ProjectPage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const [token, setToken] = useState('')
    const [showNewForm, setShowNewForm] = useState(false)
    const [formName, setFormName] = useState('')
    const [formDescription, setFormDescription] = useState('')

    useEffect(() => {
        const storedToken = localStorage.getItem('token')
        if (storedToken) {
            setToken(storedToken)
        }
    }, [])

    const { data: project } = trpc.project.getById.useQuery(
        { id: params.id },
        { enabled: !!token }
    )

    const { data: forms, refetch } = trpc.form.list.useQuery(
        { projectId: params.id },
        { enabled: !!token }
    )

    const createFormMutation = trpc.form.create.useMutation({
        onSuccess: () => {
            setShowNewForm(false)
            setFormName('')
            setFormDescription('')
            refetch()
        },
    })

    const handleCreateForm = (e: React.FormEvent) => {
        e.preventDefault()
        createFormMutation.mutate({
            projectId: params.id,
            name: formName,
            description: formDescription || undefined,
        })
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACTIVE':
                return 'bg-green-100 text-green-800'
            case 'DRAFT':
                return 'bg-gray-100 text-gray-800'
            case 'PAUSED':
                return 'bg-yellow-100 text-yellow-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    return (
        <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {project?.name || 'Loading...'}
                </h1>
                {project?.description && (
                    <p className="text-gray-600">{project.description}</p>
                )}
            </div>

            {forms && forms.length > 0 ? (
                <div>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-gray-900">Forms</h2>
                        <button
                            onClick={() => setShowNewForm(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                        >
                            + New Form
                        </button>
                    </div>

                    {showNewForm && (
                        <div className="mb-6 p-6 bg-white border rounded-lg shadow-sm">
                            <h3 className="font-semibold mb-4">Create New Form</h3>
                            <form onSubmit={handleCreateForm} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Form Name
                                    </label>
                                    <input
                                        type="text"
                                        value={formName}
                                        onChange={(e) => setFormName(e.target.value)}
                                        placeholder="e.g. Customer Satisfaction Survey"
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
                                        value={formDescription}
                                        onChange={(e) => setFormDescription(e.target.value)}
                                        placeholder="Describe your form"
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        rows={3}
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        disabled={createFormMutation.isLoading}
                                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                                    >
                                        {createFormMutation.isLoading ? 'Creating...' : 'Create Form'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowNewForm(false)}
                                        className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {forms.map((form) => (
                            <button
                                key={form.id}
                                onClick={() => router.push(`/dashboard/form/${form.id}`)}
                                className="p-6 bg-white border rounded-lg hover:shadow-md transition-shadow text-left"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="text-lg font-semibold text-gray-900 flex-1">{form.name}</h3>
                                    <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusColor(form.status)}`}>
                                        {form.status}
                                    </span>
                                </div>
                                {form.description && (
                                    <p className="text-sm text-gray-600">{form.description}</p>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white border rounded-lg p-12 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">No forms yet</h2>
                        <p className="text-gray-600 mb-8">
                            Create your first form to start collecting responses
                        </p>
                        <button
                            onClick={() => setShowNewForm(true)}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-lg"
                        >
                            Create Your First Form
                        </button>
                    </div>

                    {showNewForm && (
                        <div className="mt-6 p-6 bg-white border rounded-lg shadow-sm">
                            <h3 className="font-semibold mb-4">Create Form</h3>
                            <form onSubmit={handleCreateForm} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Form Name
                                    </label>
                                    <input
                                        type="text"
                                        value={formName}
                                        onChange={(e) => setFormName(e.target.value)}
                                        placeholder="e.g. Customer Satisfaction Survey"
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
                                        value={formDescription}
                                        onChange={(e) => setFormDescription(e.target.value)}
                                        placeholder="Describe your form"
                                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        rows={3}
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        disabled={createFormMutation.isLoading}
                                        className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                                    >
                                        {createFormMutation.isLoading ? 'Creating...' : 'Create Form'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowNewForm(false)}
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
