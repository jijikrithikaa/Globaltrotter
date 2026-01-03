'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

interface Trip {
    id: string
    fromLocation: string
    toLocation: string
    startDate: string
    endDate: string
    budget: number
}

export default function TripsPage() {
    const router = useRouter()
    const [trips, setTrips] = useState<Trip[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchTrips()
    }, [])

    const fetchTrips = async () => {
        try {
            const res = await fetch('/api/trips')
            if (!res.ok) {
                if (res.status === 401) {
                    router.push('/login')
                    return
                }
                throw new Error('Failed to fetch trips')
            }
            const data = await res.json()
            setTrips(data)
        } catch {
            setError('Failed to load trips')
        } finally {
            setLoading(false)
        }
    }

    const getStatus = (startDate: string, endDate: string) => {
        const now = new Date()
        const start = new Date(startDate)
        const end = new Date(endDate)

        if (now < start) return 'upcoming'
        if (now > end) return 'completed'
        return 'ongoing'
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--color-background)]">
                <div className="flex items-center justify-center h-screen">
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="text-6xl mb-4">🚢</div>
                        <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Gathering your journeys...</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[var(--color-background)]">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 p-4">
                <div className="container mx-auto flex justify-between items-center">
                    <Link href="/dashboard" className="text-2xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent">
                        Global Trotter
                    </Link>
                    <div className="flex gap-6 items-center font-medium">
                        <Link href="/dashboard" className="text-gray-600 hover:text-[var(--color-primary)] transition-colors">Dashboard</Link>
                        <Link href="/explore" className="text-gray-600 hover:text-[var(--color-primary)] transition-colors">Explore</Link>
                        <Link href="/trips" className="text-[var(--color-primary)] font-bold">My Trips</Link>
                    </div>
                </div>
            </nav>

            <main className="container mx-auto p-6 pt-24 pb-20">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 bg-white p-10 rounded-[2.5rem] shadow-xl shadow-blue-500/5 border border-gray-100">
                    <div>
                        <h1 className="text-5xl font-extrabold text-[var(--color-foreground)] mb-2 tracking-tight">Passport to Memories</h1>
                        <p className="text-gray-500 text-lg font-medium">You have {trips.length} active adventures planned.</p>
                    </div>
                    <div className="flex gap-4">
                        <Link
                            href="/explore"
                            className="bg-gray-100 text-gray-600 px-8 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                        >
                            Explore More
                        </Link>
                        <Link
                            href="/trips/new"
                            className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] text-white px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all"
                        >
                            + New Adventure
                        </Link>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 text-red-600 p-5 rounded-2xl mb-8 font-medium">
                        {error}
                    </div>
                )}

                {/* Trips List */}
                {trips.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {trips.map((trip) => {
                            const status = getStatus(trip.startDate, trip.endDate)
                            const statusStyles = {
                                upcoming: 'bg-blue-100 text-blue-600 border-blue-200',
                                ongoing: 'bg-green-100 text-green-600 border-green-200',
                                completed: 'bg-gray-100 text-gray-600 border-gray-200'
                            }

                            return (
                                <div
                                    key={trip.id}
                                    className="group bg-white rounded-[2rem] shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 overflow-hidden"
                                >
                                    <div className="relative h-48">
                                        <img
                                            src={`https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80`}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            alt={trip.toLocation}
                                        />
                                        <div className="absolute top-4 right-4">
                                            <span className={`px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-widest rounded-full border backdrop-blur-md bg-white/90 ${statusStyles[status]}`}>
                                                {status}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-8">
                                        <h3 className="text-2xl font-bold text-[var(--color-foreground)] mb-2 group-hover:text-[var(--color-primary)] transition-colors">
                                            {trip.toLocation}
                                        </h3>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">
                                            From {trip.fromLocation}
                                        </p>

                                        <div className="space-y-4 mb-8">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-gray-400 font-bold uppercase tracking-tighter">Budget Utilization</span>
                                                <span className="text-gray-800 font-extrabold">${trip.budget.toLocaleString()}</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-gray-100 rounded-full">
                                                <div className="h-full w-2/3 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] rounded-full" />
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-500 font-medium">
                                                <span className="text-lg">📅</span>
                                                <span className="text-sm">
                                                    {new Date(trip.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - {new Date(trip.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </span>
                                            </div>
                                        </div>

                                        <Link
                                            href={`/trips/${trip.id}`}
                                            className="block w-full text-center py-4 bg-gray-50 text-[var(--color-primary)] font-bold rounded-2xl hover:bg-[var(--color-primary)] hover:text-white transition-all transform group-hover:translate-y-[-2px]"
                                        >
                                            Explore Itinerary
                                        </Link>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="text-center py-32 bg-white rounded-[3rem] shadow-inner">
                        <div className="text-8xl mb-8">🛶</div>
                        <h2 className="text-3xl font-extrabold text-gray-800 mb-2">No adventures on the horizon</h2>
                        <p className="text-gray-400 font-medium mb-10 max-w-sm mx-auto">The world is too big to stay in one place. Your next story starts with a single destination.</p>
                        <Link
                            href="/trips/new"
                            className="inline-block bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] text-white px-12 py-5 rounded-[2rem] font-extrabold shadow-xl hover:shadow-[0_20px_40px_rgba(4,102,204,0.3)] transform hover:scale-105 transition-all"
                        >
                            + Start Planning Now
                        </Link>
                    </div>
                )}
            </main>
        </div>
    )
}
