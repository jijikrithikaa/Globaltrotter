'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, Suspense } from 'react'

interface Activity {
    name: string
    cost: string
    category: string
}

interface Stop {
    city: string
    description: string
    activities: Activity[]
}

function NewTripForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const [fromLocation, setFromLocation] = useState('Home')
    const [toLocation, setToLocation] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [budget, setBudget] = useState('')
    const [stops, setStops] = useState<Stop[]>([])

    const [showStopForm, setShowStopForm] = useState(false)
    const [showFlight, setShowFlight] = useState(false)
    const [currentStop, setCurrentStop] = useState<Stop>({ city: '', description: '', activities: [] })
    const [currentActivity, setCurrentActivity] = useState<Activity>({ name: '', cost: '', category: 'Sightseeing' })

    useEffect(() => {
        const dest = searchParams.get('dest')
        if (dest) {
            setToLocation(dest)
        }
    }, [searchParams])

    const addActivity = () => {
        if (!currentActivity.name || !currentActivity.cost) {
            alert('Please fill in activity details')
            return
        }
        setCurrentStop({
            ...currentStop,
            activities: [...currentStop.activities, currentActivity]
        })
        setCurrentActivity({ name: '', cost: '', category: 'Sightseeing' })
    }

    const removeActivity = (index: number) => {
        setCurrentStop({
            ...currentStop,
            activities: currentStop.activities.filter((_, i) => i !== index)
        })
    }

    const addStop = () => {
        if (!currentStop.city) {
            alert('Please enter a city name')
            return
        }
        setStops([...stops, currentStop])
        setCurrentStop({ city: '', description: '', activities: [] })
        setShowStopForm(false)
    }

    const removeStop = (index: number) => {
        setStops(stops.filter((_, i) => i !== index))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        if (!toLocation || !startDate || !endDate || !budget) {
            setError('Please fill in all required fields')
            setLoading(false)
            return
        }

        try {
            const res = await fetch('/api/trips', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fromLocation,
                    toLocation,
                    startDate,
                    endDate,
                    budget: parseFloat(budget),
                    stops
                })
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Failed to create trip')
            }

            // Trigger Flight Animation
            setShowFlight(true)

            // Wait for animation to finish before redirecting
            setTimeout(() => {
                router.push('/trips')
            }, 3000)

        } catch (err: any) {
            setError(err.message || 'Failed to create trip')
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[var(--color-background)]">
            {/* Navbar */}
            <nav className="bg-white border-b border-gray-100 p-4 shadow-sm">
                <div className="container mx-auto flex justify-between items-center">
                    <Link href="/dashboard" className="text-2xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent">
                        Global Trotter
                    </Link>
                    <div className="flex gap-4 items-center font-medium">
                        <Link href="/dashboard" className="text-gray-600 hover:text-[var(--color-primary)]">Dashboard</Link>
                        <Link href="/explore" className="text-gray-600 hover:text-[var(--color-primary)]">Explore</Link>
                        <Link href="/trips" className="text-gray-600 hover:text-[var(--color-primary)]">My Trips</Link>
                    </div>
                </div>
            </nav>

            <main className="container mx-auto p-6 max-w-4xl py-12">
                <div className="mb-10 text-center">
                    <h1 className="text-5xl font-extrabold text-[var(--color-foreground)] mb-3">Map Your Adventure</h1>
                    <p className="text-gray-500 text-lg">Every great journey starts with a single plan.</p>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mb-8 shadow-sm">
                        <p className="font-bold">Error</p>
                        <p>{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Basic Info */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-3xl shadow-xl shadow-blue-500/5 p-8 border border-gray-100">
                            <h2 className="text-xl font-bold text-[var(--color-foreground)] mb-6 flex items-center gap-2">
                                <span className="p-2 bg-blue-100 text-blue-600 rounded-lg">📍</span>
                                Core Details
                            </h2>

                            <div className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Flying From</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[var(--color-primary)] outline-none transition-all"
                                        placeholder="e.g. Home, Delhi, NYC"
                                        value={fromLocation}
                                        onChange={(e) => setFromLocation(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Flying To</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[var(--color-primary)] outline-none transition-all"
                                        placeholder="e.g., Paris, Tokyo"
                                        value={toLocation}
                                        onChange={(e) => setToLocation(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Total Budget (USD)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[var(--color-primary)] outline-none transition-all"
                                        placeholder="5000"
                                        value={budget}
                                        onChange={(e) => setBudget(e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Start Date</label>
                                        <input
                                            type="date"
                                            required
                                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[var(--color-primary)] outline-none transition-all"
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">End Date</label>
                                        <input
                                            type="date"
                                            required
                                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[var(--color-primary)] outline-none transition-all"
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] text-white font-bold rounded-2xl shadow-[0_10px_30px_rgba(4,102,204,0.3)] hover:shadow-[0_15px_35px_rgba(4,102,204,0.4)] transition-all transform hover:-translate-y-1 disabled:opacity-50"
                        >
                            {loading ? 'Finalizing...' : 'Create My Trip'}
                        </button>
                    </div>

                    {/* Right Column: Itinerary */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-3xl shadow-xl shadow-blue-500/5 p-8 border border-gray-100 min-h-[500px]">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-xl font-bold text-[var(--color-foreground)] flex items-center gap-2">
                                    <span className="p-2 bg-green-100 text-green-600 rounded-lg">🗓️</span>
                                    Itinerary Breakdown
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setShowStopForm(true)}
                                    className="px-5 py-2.5 bg-[var(--color-primary)] text-white rounded-xl font-bold text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
                                >
                                    <span>+</span> Add Destination Stop
                                </button>
                            </div>

                            {stops.length === 0 && !showStopForm && (
                                <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-gray-100 rounded-3xl">
                                    <div className="text-4xl mb-4">🌍</div>
                                    <p className="text-gray-400 font-medium">No stops added yet. Your journey is a blank canvas!</p>
                                </div>
                            )}

                            <div className="space-y-6">
                                {stops.map((stop, index) => (
                                    <div key={index} className="relative bg-gray-50 rounded-2xl p-6 border border-gray-100">
                                        <button
                                            type="button"
                                            onClick={() => removeStop(index)}
                                            className="absolute top-4 right-4 text-gray-300 hover:text-red-500 transition-colors"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                        <h3 className="text-lg font-bold text-[var(--color-foreground)] mb-1">{stop.city}</h3>
                                        <p className="text-sm text-gray-500 mb-4">{stop.description}</p>

                                        <div className="space-y-2">
                                            {stop.activities.map((act, actIndex) => (
                                                <div key={actIndex} className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-xs font-bold px-2 py-1 bg-blue-50 text-blue-600 rounded-md">{act.category}</span>
                                                        <span className="font-medium text-gray-700">{act.name}</span>
                                                    </div>
                                                    <span className="font-bold text-[var(--color-primary)]">${parseFloat(act.cost).toLocaleString()}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}

                                {showStopForm && (
                                    <div className="bg-[var(--color-primary)]/5 rounded-3xl p-8 border-2 border-[var(--color-primary)]/20 shadow-inner space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-bold text-[var(--color-primary)] uppercase tracking-wider mb-2">City Name</label>
                                                <input
                                                    type="text"
                                                    className="w-full px-5 py-3 bg-white border-none rounded-2xl outline-none"
                                                    placeholder="e.g. Rome"
                                                    value={currentStop.city}
                                                    onChange={(e) => setCurrentStop({ ...currentStop, city: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-[var(--color-primary)] uppercase tracking-wider mb-2">Short Description / Notes</label>
                                                <input
                                                    type="text"
                                                    className="w-full px-5 py-3 bg-white border-none rounded-2xl outline-none"
                                                    placeholder="e.g. Visit the Colosseum"
                                                    value={currentStop.description}
                                                    onChange={(e) => setCurrentStop({ ...currentStop, description: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-2xl p-6 space-y-4">
                                            <h4 className="font-bold text-gray-700">Add Activity / Experience</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                <input
                                                    type="text"
                                                    placeholder="Activity Name"
                                                    className="md:col-span-1 px-4 py-2 bg-gray-50 rounded-xl outline-none"
                                                    value={currentActivity.name}
                                                    onChange={(e) => setCurrentActivity({ ...currentActivity, name: e.target.value })}
                                                />
                                                <select
                                                    className="px-4 py-2 bg-gray-50 rounded-xl outline-none"
                                                    value={currentActivity.category}
                                                    onChange={(e) => setCurrentActivity({ ...currentActivity, category: e.target.value })}
                                                >
                                                    <option>Sightseeing</option>
                                                    <option>Food</option>
                                                    <option>Restaurant</option>
                                                    <option>Transport</option>
                                                    <option>Stay</option>
                                                </select>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="number"
                                                        placeholder="Cost"
                                                        className="flex-1 px-4 py-2 bg-gray-50 rounded-xl outline-none"
                                                        value={currentActivity.cost}
                                                        onChange={(e) => setCurrentActivity({ ...currentActivity, cost: e.target.value })}
                                                    />
                                                    <button onClick={addActivity} type="button" className="bg-blue-600 text-white px-4 rounded-xl font-bold">+</button>
                                                </div>
                                            </div>

                                            {currentStop.activities.length > 0 && (
                                                <div className="pt-4 border-t border-gray-50 space-y-2">
                                                    {currentStop.activities.map((a, i) => (
                                                        <div key={i} className="flex justify-between text-sm items-center">
                                                            <span>{a.name} ({a.category})</span>
                                                            <div className="flex items-center gap-3">
                                                                <span className="font-bold">${a.cost}</span>
                                                                <button type="button" onClick={() => removeActivity(i)} className="text-red-400">×</button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                type="button"
                                                onClick={addStop}
                                                className="flex-1 py-3 bg-[var(--color-primary)] text-white font-bold rounded-2xl"
                                            >
                                                Confirm Stop
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowStopForm(false)}
                                                className="px-6 py-3 bg-white text-gray-500 font-bold rounded-2xl"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </form>
            </main>

            {/* Flight Animation Overlay */}
            {showFlight && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none overflow-hidden">
                    <div className="absolute inset-0 bg-blue-900/40 backdrop-blur-md animate-fade-in" />
                    <div className="relative w-full h-full flex items-center justify-center">
                        {/* Trail effect */}
                        <div className="absolute w-[200vw] h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent -rotate-15 animate-trail" />

                        <div className="animate-flight-across text-[12rem] filter drop-shadow-[0_20px_50px_rgba(255,255,255,0.4)]">
                            ✈️
                        </div>

                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-48 text-center animate-fade-up">
                            <div className="inline-block px-6 py-2 bg-orange-500 text-white text-[10px] font-black uppercase tracking-[0.4em] mb-4 rounded-full shadow-xl">
                                National Air Carrier
                            </div>
                            <h2 className="text-6xl md:text-8xl font-black text-white tracking-tighter drop-shadow-2xl">
                                WINGS OF <span className="text-orange-400">BHARAT</span>
                            </h2>
                            <p className="text-xl md:text-2xl font-bold text-white/80 mt-6 tracking-widest uppercase">
                                Your journey is taking flight...
                            </p>
                        </div>
                    </div>

                    <style jsx global>{`
                        @keyframes flight-across {
                            0% { 
                                transform: translate(-120vw, 40vh) rotate(-15deg) scale(0.5); 
                                opacity: 0; 
                            }
                            20% { opacity: 1; }
                            50% { scale: 1.2; }
                            80% { opacity: 1; }
                            100% { 
                                transform: translate(120vw, -40vh) rotate(-15deg) scale(0.5); 
                                opacity: 0; 
                            }
                        }
                        @keyframes trail {
                            0% { transform: translate(-100%, 40vh) rotate(-15deg); }
                            100% { transform: translate(100%, -40vh) rotate(-15deg); }
                        }
                        .animate-flight-across {
                            animation: flight-across 4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                        }
                        .animate-trail {
                            animation: trail 4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                        }
                        @keyframes fade-up {
                            0% { opacity: 0; transform: translate(-50%, 40px); }
                            100% { opacity: 1; transform: translate(-50%, 0); }
                        }
                        .animate-fade-up {
                            animation: fade-up 1s ease-out 1s forwards;
                            opacity: 0;
                        }
                    `}</style>
                </div>
            )}

        </div>
    )
}

export default function NewTripPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <NewTripForm />
        </Suspense>
    )
}
