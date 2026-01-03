import Link from 'next/link'

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] p-4 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-10 left-10 w-32 h-32 bg-white opacity-10 rounded-full animate-float blur-xl"></div>
            <div className="absolute bottom-10 right-10 w-48 h-48 bg-white opacity-10 rounded-full animate-float blur-xl" style={{ animationDelay: '2s' }}></div>

            <div className="w-full max-w-md bg-[var(--color-card-bg)] p-8 rounded-2xl shadow-2xl z-10">
                <div className="text-center mb-6">
                    <Link href="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)]">
                        Global Trotter
                    </Link>
                </div>
                {children}
            </div>
        </div>
    )
}
