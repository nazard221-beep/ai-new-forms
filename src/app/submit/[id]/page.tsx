'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc'

export default function SubmitFormPage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const [submissionId, setSubmissionId] = useState<string | null>(null)
    const [responses, setResponses] = useState<Record<string, string>>({})
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
    const [isCompleted, setIsCompleted] = useState(false)

    const startMutation = trpc.submission.start.useMutation({
        onSuccess: (data) => {
            setSubmissionId(data.submission.id)
        },
    })

    const saveResponseMutation = trpc.submission.saveResponse.useMutation()

    const completeMutation = trpc.submission.complete.useMutation({
        onSuccess: () => {
            setIsCompleted(true)
        },
        onError: (error) => {
            alert(error.message)
        },
    })

    useEffect(() => {
        startMutation.mutate({ formId: params.id })
    }, [params.id])

    const form = startMutation.data?.form
    const questions = form?.questions || []
    const currentQuestion = questions[currentQuestionIndex]

    const handleNext = async () => {
        if (!currentQuestion || !submissionId) return

        const value = responses[currentQuestion.id]

        if (currentQuestion.required && !value) {
            alert('This question is required')
            return
        }

        await saveResponseMutation.mutateAsync({
            submissionId,
            questionId: currentQuestion.id,
            responseValue: value,
        })

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1)
        } else {
            completeMutation.mutate({ submissionId })
        }
    }

    const handleBack = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1)
        }
    }

    const handleResponseChange = (value: string) => {
        setResponses({
            ...responses,
            [currentQuestion.id]: value,
        })
    }

    if (startMutation.isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p className="text-lg text-gray-600">Loading form...</p>
            </div>
        )
    }

    if (startMutation.error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
                <div className="max-w-md bg-white border rounded-lg p-8 text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Form Not Available</h2>
                    <p className="text-gray-600">{startMutation.error.message}</p>
                </div>
            </div>
        )
    }

    if (isCompleted) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
                <div className="max-w-md bg-white border rounded-lg p-12 text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg
                            className="w-10 h-10 text-green-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-3">Thank You!</h1>
                    <p className="text-gray-600 mb-8">
                        Your response has been submitted successfully.
                    </p>
                    <p className="text-sm text-gray-500">You can close this window now.</p>
                </div>
            </div>
        )
    }

    if (!form || !currentQuestion) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p className="text-gray-600">No questions available</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
            <div className="w-full max-w-2xl">
                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{form.name}</h1>
                    {form.description && (
                        <p className="text-gray-600">{form.description}</p>
                    )}
                    <div className="mt-4 flex items-center justify-center gap-2">
                        <div className="h-1 bg-gray-200 rounded-full flex-1">
                            <div
                                className="h-1 bg-blue-600 rounded-full transition-all"
                                style={{
                                    width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`,
                                }}
                            />
                        </div>
                        <span className="text-sm text-gray-600 min-w-[4rem] text-right">
                            {currentQuestionIndex + 1} of {questions.length}
                        </span>
                    </div>
                </div>

                {/* Question Card */}
                <div className="bg-white border rounded-lg p-8 shadow-sm mb-6">
                    <label className="block text-xl font-medium text-gray-900 mb-6">
                        {currentQuestion.questionText}
                        {currentQuestion.required && (
                            <span className="text-red-500 ml-1">*</span>
                        )}
                    </label>

                    {currentQuestion.questionType === 'SHORT_TEXT' && (
                        <input
                            type="text"
                            value={responses[currentQuestion.id] || ''}
                            onChange={(e) => handleResponseChange(e.target.value)}
                            className="w-full px-4 py-3 border rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Your answer"
                        />
                    )}

                    {currentQuestion.questionType === 'LONG_TEXT' && (
                        <textarea
                            value={responses[currentQuestion.id] || ''}
                            onChange={(e) => handleResponseChange(e.target.value)}
                            className="w-full px-4 py-3 border rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={5}
                            placeholder="Your answer"
                        />
                    )}

                    {currentQuestion.questionType === 'EMAIL' && (
                        <input
                            type="email"
                            value={responses[currentQuestion.id] || ''}
                            onChange={(e) => handleResponseChange(e.target.value)}
                            className="w-full px-4 py-3 border rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="email@example.com"
                        />
                    )}

                    {currentQuestion.questionType === 'NUMBER' && (
                        <input
                            type="number"
                            value={responses[currentQuestion.id] || ''}
                            onChange={(e) => handleResponseChange(e.target.value)}
                            className="w-full px-4 py-3 border rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="0"
                        />
                    )}

                    {currentQuestion.questionType === 'DATE' && (
                        <input
                            type="date"
                            value={responses[currentQuestion.id] || ''}
                            onChange={(e) => handleResponseChange(e.target.value)}
                            className="w-full px-4 py-3 border rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    )}

                    {currentQuestion.questionType === 'BINARY' && (
                        <div className="space-y-3">
                            <button
                                onClick={() => handleResponseChange('Yes')}
                                className={`w-full px-6 py-4 border-2 rounded-lg text-lg font-medium transition-colors ${responses[currentQuestion.id] === 'Yes'
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'hover:bg-gray-50 border-gray-300'
                                    }`}
                            >
                                Yes
                            </button>
                            <button
                                onClick={() => handleResponseChange('No')}
                                className={`w-full px-6 py-4 border-2 rounded-lg text-lg font-medium transition-colors ${responses[currentQuestion.id] === 'No'
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'hover:bg-gray-50 border-gray-300'
                                    }`}
                            >
                                No
                            </button>
                        </div>
                    )}
                </div>

                {/* Navigation */}
                <div className="flex justify-between items-center">
                    <button
                        onClick={handleBack}
                        disabled={currentQuestionIndex === 0}
                        className="px-6 py-3 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    >
                        ← Back
                    </button>
                    <button
                        onClick={handleNext}
                        disabled={saveResponseMutation.isLoading || completeMutation.isLoading}
                        className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
                    >
                        {currentQuestionIndex < questions.length - 1 ? 'Next →' : 'Submit'}
                    </button>
                </div>
            </div>
        </div>
    )
}
