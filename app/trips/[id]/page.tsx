'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface Activity {
    id: string
    name: string
    cost: number
    category: string
}

interface Stop {
    id: string
    city: string
    order: number
    description?: string
    activities: Activity[]
}

interface Trip {
    id: string
    fromLocation: string
    toLocation: string
    startDate: string
    endDate: string
    budget: number
    stops: Stop[]
    createdAt: string
}

export default function TripDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const [trip, setTrip] = useState<Trip | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [deleting, setDeleting] = useState(false)

    useEffect(() => {
        fetchTrip()
    }, [params.id])

    const fetchTrip = async () => {
        try {
            const res = await fetch(`/api/trips/${params.id}`)
            if (!res.ok) {
                throw new Error('Failed to fetch trip')
            }
            const data = await res.json()
            setTrip(data)
        } catch {
            setError('Failed to load trip details')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this trip?')) {
            return
        }

        setDeleting(true)
        try {
            const res = await fetch(`/api/trips/${params.id}`, {
                method: 'DELETE'
            })

            if (!res.ok) {
                throw new Error('Failed to delete trip')
            }

            router.push('/trips')
        } catch {
            alert('Failed to delete trip')
            setDeleting(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--color-background)] flex items-center justify-center">
                <div className="animate-pulse text-center">
                    <div className="text-6xl mb-4">✈️</div>
                    <p className="text-gray-500 font-medium">Navigating your itinerary...</p>
                </div>
            </div>
        )
    }

    if (error || !trip) {
        return (
            <div className="min-h-screen bg-[var(--color-background)] flex items-center justify-center">
                <div className="text-center bg-white p-12 rounded-3xl shadow-xl">
                    <div className="text-6xl mb-6">🏜️</div>
                    <p className="text-2xl font-bold text-gray-800 mb-2">{error || 'Trip not found'}</p>
                    <p className="text-gray-500 mb-8">This destination seems to be off the map.</p>
                    <Link href="/trips" className="bg-[var(--color-primary)] text-white px-8 py-3 rounded-full font-bold shadow-lg hover:opacity-90 transition-opacity">
                        Back to My Trips
                    </Link>
                </div>
            </div>
        )
    }

    const totalSpent = trip.stops.reduce((total, stop) =>
        total + stop.activities.reduce((sum, activity) => sum + activity.cost, 0), 0
    )

    const categories = Array.from(new Set(trip.stops.flatMap(s => s.activities.map(a => a.category))))
    const categoryTotals = categories.map(cat => ({
        name: cat,
        total: trip.stops.flatMap(s => s.activities).filter(a => a.category === cat).reduce((sum, a) => sum + a.cost, 0)
    })).sort((a, b) => b.total - a.total)

    const budgetStatus = (totalSpent / trip.budget) * 100

    return (
        <div className="min-h-screen bg-[var(--color-background)]">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 p-4">
                <div className="container mx-auto flex justify-between items-center">
                    <Link href="/dashboard" className="text-2xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent">
                        Global Trotter
                    </Link>
                    <div className="flex gap-6 items-center font-medium">
                        <Link href="/dashboard" className="text-gray-600 hover:text-[var(--color-primary)]">Dashboard</Link>
                        <Link href="/explore" className="text-gray-600 hover:text-[var(--color-primary)]">Explore</Link>
                        <Link href="/trips" className="text-[var(--color-primary)]">My Trips</Link>
                    </div>
                </div>
            </nav>

            <main className="container mx-auto p-6 pt-24 pb-20 max-w-6xl">
                {/* Header Section */}
                <div className="relative mb-12 rounded-3xl overflow-hidden h-[40vh]">
                    <img
                        src={`https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600&q=80`}
                        className="w-full h-full object-cover"
                        alt={trip.toLocation}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-10 left-10 text-white">
                        <Link href="/trips" className="text-white/70 hover:text-white mb-4 inline-block font-medium">← Back to Trips</Link>
                        <h1 className="text-5xl font-extrabold mb-1">{trip.toLocation}</h1>
                        <p className="text-xl font-bold opacity-80 mb-4 tracking-wide uppercase">From {trip.fromLocation}</p>
                        <div className="flex items-center gap-4 text-white/90 font-medium">
                            <span className="flex items-center gap-1">📅 {new Date(trip.startDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })} - {new Date(trip.endDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                    </div>
                    <div className="absolute top-10 right-10">
                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="bg-white/20 backdrop-blur-md text-white border border-white/30 px-6 py-2 rounded-full font-bold hover:bg-red-500 transition-all disabled:opacity-50"
                        >
                            {deleting ? 'Deleting...' : 'Delete Trip'}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Left Side: Budget and Categories */}
                    <div className="lg:col-span-1 space-y-8">
                        {/* Budget Card */}
                        <div className="bg-white rounded-3xl p-8 shadow-xl shadow-blue-500/5 border border-gray-100">
                            <h3 className="text-xl font-bold mb-6">Financial Overview</h3>
                            <div className="space-y-6">
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-gray-500 font-medium">Budget Utilization</span>
                                        <span className={`font-bold ${budgetStatus > 100 ? 'text-red-500' : 'text-[var(--color-primary)]'}`}>
                                            {budgetStatus.toFixed(1)}%
                                        </span>
                                    </div>
                                    <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-1000 ${budgetStatus > 100 ? 'bg-red-500' : 'bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)]'}`}
                                            style={{ width: `${Math.min(budgetStatus, 100)}%` }}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase mb-1">Total Budget</p>
                                        <p className="text-2xl font-extrabold text-gray-800">${trip.budget.toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase mb-1">Spent So Far</p>
                                        <p className="text-2xl font-extrabold text-[var(--color-secondary)]">${totalSpent.toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Category Breakdown */}
                        <div className="bg-white rounded-3xl p-8 shadow-xl shadow-blue-500/5 border border-gray-100">
                            <h3 className="text-xl font-bold mb-6">Spending Highlights</h3>
                            <div className="space-y-4">
                                {categoryTotals.map((cat, i) => (
                                    <div key={i} className="flex justify-between items-center group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-[var(--color-primary)] group-hover:scale-150 transition-transform" />
                                            <span className="text-gray-600 font-medium">{cat.name}</span>
                                        </div>
                                        <span className="font-bold text-gray-800">${cat.total.toLocaleString()}</span>
                                    </div>
                                ))}
                                {categoryTotals.length === 0 && <p className="text-gray-400 text-center italic">No expenses recorded yet.</p>}
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Detailed Itinerary */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white rounded-3xl p-10 shadow-xl shadow-blue-500/5 border border-gray-100">
                            <h2 className="text-3xl font-extrabold mb-10 flex items-center gap-3">
                                <span className="p-3 bg-blue-100 text-blue-600 rounded-2xl">🗺️</span>
                                Detailed Itinerary
                            </h2>

                            <div className="relative space-y-12">
                                {/* Vertical Line Connection */}
                                <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-gray-100 -z-1" />

                                {trip.stops.map((stop, index) => (
                                    <div key={stop.id} className="relative pl-16">
                                        {/* Stop Circle */}
                                        <div className="absolute left-0 top-0 w-12 h-12 bg-white border-4 border-[var(--color-primary)] rounded-full flex items-center justify-center font-bold text-[var(--color-primary)] z-10 shadow-lg">
                                            {index + 1}
                                        </div>

                                        <div className="mb-6">
                                            <h3 className="text-2xl font-bold text-gray-800 mb-1">{stop.city}</h3>
                                            {stop.description && (
                                                <p className="text-gray-500 font-medium max-w-lg">{stop.description}</p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {stop.activities.map((activity) => (
                                                <div
                                                    key={activity.id}
                                                    className="bg-gray-50 hover:bg-white p-5 rounded-2xl border border-gray-100 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 flex justify-between items-start"
                                                >
                                                    <div className="space-y-1">
                                                        <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500 bg-blue-50 px-2 py-0.5 rounded-md">
                                                            {activity.category}
                                                        </span>
                                                        <h4 className="font-bold text-gray-800">{activity.name}</h4>
                                                    </div>
                                                    <span className="font-extrabold text-[var(--color-primary)]">
                                                        ${activity.cost.toLocaleString()}
                                                    </span>
                                                </div>
                                            ))}
                                            {stop.activities.length === 0 && (
                                                <p className="text-gray-400 italic text-sm">No specific plans for this stop yet.</p>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {trip.stops.length === 0 && (
                                    <div className="text-center py-20">
                                        <div className="text-6xl mb-6">⛵</div>
                                        <p className="text-xl font-bold text-gray-400">Your itinerary is empty.</p>
                                        <p className="text-gray-400">Add some stops to start your adventure!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
