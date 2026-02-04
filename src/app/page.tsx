export default function HomePage() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-24">
            <div className="text-center">
                <h1 className="text-4xl font-bold mb-4">AI Forms</h1>
                <p className="text-xl text-gray-600">Intelligent Form Builder Platform</p>
                <div className="mt-8 space-x-4">
                    <a
                        href="/login"
                        className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Login
                    </a>
                    <a
                        href="/register"
                        className="inline-block px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                    >
                        Register
                    </a>
                </div>
            </div>
        </main>
    )
}
