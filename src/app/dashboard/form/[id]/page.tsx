'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc'

type Tab = 'builder' | 'analytics'

export default function FormBuilderPage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const [token, setToken] = useState('')
    const [activeTab, setActiveTab] = useState<Tab>('builder')
    const [questionText, setQuestionText] = useState('')
    const [questionType, setQuestionType] = useState<string>('SHORT_TEXT')
    const [required, setRequired] = useState(false)

    useEffect(() => {
        const storedToken = localStorage.getItem('token')
        if (!storedToken) {
            router.push('/login')
        } else {
            setToken(storedToken)
        }
    }, [router])

    const { data: form, refetch } = trpc.form.getById.useQuery(
        { id: params.id },
        { enabled: !!token }
    )

    const { data: analytics } = trpc.analytics.getFormAnalytics.useQuery(
        { formId: params.id },
        { enabled: !!token && activeTab === 'analytics' }
    )

    const addQuestionMutation = trpc.form.addQuestion.useMutation({
        onSuccess: () => {
            setQuestionText('')
            setQuestionType('SHORT_TEXT')
            setRequired(false)
            refetch()
        },
    })

    const publishMutation = trpc.form.publish.useMutation({
        onSuccess: () => {
            refetch()
        },
    })

    const handleAddQuestion = (e: React.FormEvent) => {
        e.preventDefault()
        addQuestionMutation.mutate({
            formId: params.id,
            questionText,
            questionType: questionType as any,
            required,
        })
    }

    const handlePublish = () => {
        if (confirm('Publish this form? You cannot modify it after publishing.')) {
            publishMutation.mutate({ id: params.id })
        }
    }

    const formatTime = (seconds: number) => {
        if (seconds < 60) return `${seconds}s`
        const minutes = Math.floor(seconds / 60)
        const remainingSeconds = seconds % 60
        return `${minutes}m ${remainingSeconds}s`
    }

    if (!token) return null

    return (
        <main className="min-h-screen p-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => form && router.push(`/dashboard/project/${form.projectId}`)}
                            className="text-gray-600 hover:text-gray-800"
                        >
                            ← Back to Forms
                        </button>
                    </div>
                    {form?.status === 'DRAFT' && form.questions && form.questions.length > 0 && (
                        <button
                            onClick={handlePublish}
                            disabled={publishMutation.isLoading}
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                            {publishMutation.isLoading ? 'Publishing...' : 'Publish Form'}
                        </button>
                    )}
                </div>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">{form?.name || 'Loading...'}</h1>
                    {form?.description && <p className="text-gray-600">{form.description}</p>}
                    {form?.status && (
                        <span
                            className={`inline-block mt-2 px-3 py-1 text-sm rounded ${form.status === 'ACTIVE'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-800'
                                }`}
                        >
                            {form.status}
                        </span>
                    )}
                    {form?.status === 'ACTIVE' && (
                        <div className="mt-3">
                            <p className="text-sm text-gray-600 mb-1">Share this form:</p>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={`${window.location.origin}/submit/${params.id}`}
                                    readOnly
                                    className="flex-1 px-3 py-2 border rounded text-sm bg-gray-50"
                                />
                                <button
                                    onClick={() => {
                                        navigator.clipboard.writeText(`${window.location.origin}/submit/${params.id}`)
                                        alert('Link copied!')
                                    }}
                                    className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 text-sm"
                                >
                                    Copy
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Tabs */}
                <div className="border-b mb-6">
                    <div className="flex gap-6">
                        <button
                            onClick={() => setActiveTab('builder')}
                            className={`pb-3 px-1 border-b-2 font-medium ${activeTab === 'builder'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-800'
                                }`}
                        >
                            Questions
                        </button>
                        <button
                            onClick={() => setActiveTab('analytics')}
                            className={`pb-3 px-1 border-b-2 font-medium ${activeTab === 'analytics'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-800'
                                }`}
                        >
                            Analytics
                        </button>
                    </div>
                </div>

                {/* Builder Tab */}
                {activeTab === 'builder' && (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Questions</h2>

                        {form?.questions && form.questions.length > 0 ? (
                            <div className="space-y-3 mb-6">
                                {form.questions.map((question, index) => (
                                    <div key={question.id} className="p-4 border rounded-lg bg-white">
                                        <div className="flex items-start gap-3">
                                            <span className="text-gray-500 font-medium">{index + 1}.</span>
                                            <div className="flex-1">
                                                <p className="font-medium">
                                                    {question.questionText}
                                                    {question.required && <span className="text-red-500 ml-1">*</span>}
                                                </p>
                                                <p className="text-sm text-gray-500 mt-1">
                                                    Type: {question.questionType.replace('_', ' ')}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-600 mb-6">No questions yet. Add your first question below.</p>
                        )}

                        {form?.status === 'DRAFT' && (
                            <div className="p-6 border rounded-lg bg-gray-50">
                                <h3 className="font-semibold mb-4">Add Question</h3>
                                <form onSubmit={handleAddQuestion} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Question Text</label>
                                        <input
                                            type="text"
                                            value={questionText}
                                            onChange={(e) => setQuestionText(e.target.value)}
                                            className="w-full px-4 py-2 border rounded-lg"
                                            placeholder="Enter your question"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-1">Question Type</label>
                                        <select
                                            value={questionType}
                                            onChange={(e) => setQuestionType(e.target.value)}
                                            className="w-full px-4 py-2 border rounded-lg"
                                        >
                                            <option value="SHORT_TEXT">Short Text</option>
                                            <option value="LONG_TEXT">Long Text</option>
                                            <option value="SINGLE_CHOICE">Single Choice</option>
                                            <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                                            <option value="RATING">Rating</option>
                                            <option value="BINARY">Yes/No</option>
                                            <option value="EMAIL">Email</option>
                                            <option value="NUMBER">Number</option>
                                            <option value="DATE">Date</option>
                                        </select>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id="required"
                                            checked={required}
                                            onChange={(e) => setRequired(e.target.checked)}
                                            className="w-4 h-4"
                                        />
                                        <label htmlFor="required" className="text-sm">
                                            Required question
                                        </label>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={addQuestionMutation.isLoading}
                                        className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                    >
                                        {addQuestionMutation.isLoading ? 'Adding...' : 'Add Question'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {form?.status !== 'DRAFT' && (
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-blue-800">
                                    This form is published. You cannot modify questions after publishing.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Analytics Tab */}
                {activeTab === 'analytics' && (
                    <div>
                        <h2 className="text-xl font-semibold mb-6">Analytics</h2>

                        {analytics ? (
                            <div className="space-y-6">
                                {/* Key Metrics */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="p-6 border rounded-lg bg-white">
                                        <p className="text-sm text-gray-600 mb-1">Total Submissions</p>
                                        <p className="text-3xl font-bold">{analytics.totalCompleted}</p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {analytics.totalStarted} started
                                        </p>
                                    </div>

                                    <div className="p-6 border rounded-lg bg-white">
                                        <p className="text-sm text-gray-600 mb-1">Completion Rate</p>
                                        <p className="text-3xl font-bold">{analytics.completionRate}%</p>
                                    </div>

                                    <div className="p-6 border rounded-lg bg-white">
                                        <p className="text-sm text-gray-600 mb-1">Avg. Time to Complete</p>
                                        <p className="text-3xl font-bold">
                                            {analytics.avgTimeToComplete > 0
                                                ? formatTime(analytics.avgTimeToComplete)
                                                : 'N/A'}
                                        </p>
                                    </div>
                                </div>

                                {/* Timeline */}
                                {analytics.timeline.length > 0 && (
                                    <div className="p-6 border rounded-lg bg-white">
                                        <h3 className="font-semibold mb-4">Submissions Timeline (Last 30 Days)</h3>
                                        <div className="space-y-2">
                                            {analytics.timeline.slice(-10).map((item) => (
                                                <div key={item.date} className="flex items-center gap-3">
                                                    <span className="text-sm text-gray-600 w-28">{item.date}</span>
                                                    <div className="flex-1 bg-gray-200 rounded-full h-6">
                                                        <div
                                                            className="bg-blue-600 h-6 rounded-full flex items-center px-2"
                                                            style={{
                                                                width: `${Math.max(
                                                                    (item.count / Math.max(...analytics.timeline.map((t) => t.count))) * 100,
                                                                    10
                                                                )}%`,
                                                            }}
                                                        >
                                                            <span className="text-xs text-white font-medium">{item.count}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {analytics.totalCompleted === 0 && (
                                    <div className="p-8 text-center text-gray-600 border rounded-lg">
                                        <p>No submissions yet. Share your form to start collecting responses.</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p>Loading analytics...</p>
                        )}
                    </div>
                )}
            </div>
        </main>
    )
}
