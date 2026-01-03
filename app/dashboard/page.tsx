'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Trip {
    id: string
    destination: string
    toLocation: string
    startDate: string
    endDate: string
    budget: number
}

const FEATURED_PLACES = [
    { id: 1, name: 'Tokyo, Japan', image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1600&q=80', description: 'Metropolitan neon lights and cherry blossoms.' },
    { id: 2, name: 'Santorini, Greece', image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1600&q=80', description: 'Azure waters and iconic white architecture.' },
    { id: 3, name: 'Kyoto, Japan', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1600&q=80', description: 'Serene Zen gardens and timeless tradition.' },
]

export default function DashboardPage() {
    const router = useRouter()
    const [trips, setTrips] = useState<Trip[]>([])
    const [loading, setLoading] = useState(true)
    const [globalReviews, setGlobalReviews] = useState<any[]>([])

    useEffect(() => {
        const fetchTrips = async () => {
            try {
                const res = await fetch('/api/trips')
                if (res.status === 401) {
                    router.push('/login')
                    return
                }
                if (res.ok) {
                    const data = await res.json()
                    setTrips(data)
                }
            } catch (err) {
                console.error('Failed to fetch trips:', err)
            } finally {
                setLoading(false)
            }
        }

        const fetchGlobalReviews = async () => {
            try {
                // Fetch recent reviews to show a global feed
                const res = await fetch('/api/reviews?placeName=Paris')
                if (res.ok) {
                    const data = await res.json()
                    setGlobalReviews(Array.isArray(data) ? data.slice(0, 3) : [])
                }
            } catch (err) {
                console.error('Failed to fetch reviews:', err)
            }
        }

        fetchTrips()
        fetchGlobalReviews()
    }, [router])

    const handleLogout = async () => {
        document.cookie = 'token=; Max-Age=0; path=/;'
        router.push('/login')
    }

    const totalSpending = trips.reduce((acc, t) => acc + t.budget, 0)
    const tripCount = trips.length
    const hasLoyaltyDiscount = tripCount >= 3

    return (
        <div className="min-h-screen bg-[#fafafa]">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-2xl border-b border-gray-100 p-4">
                <div className="container mx-auto flex justify-between items-center">
                    <Link href="/dashboard" className="text-2xl font-black bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 bg-clip-text text-transparent tracking-tighter">
                        GLOBAL TROTTER
                    </Link>
                    <div className="flex gap-8 items-center">
                        <Link href="/dashboard" className="text-sm font-bold tracking-tight text-blue-600">Dashboard</Link>
                        <Link href="/explore" className="text-sm font-bold tracking-tight text-gray-400 hover:text-gray-900 transition-colors">Explore</Link>
                        <Link href="/trips" className="text-sm font-bold tracking-tight text-gray-400 hover:text-gray-900 transition-colors">My Trips</Link>
                        <button
                            onClick={handleLogout}
                            className="bg-gray-100 text-gray-900 px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition-all active:scale-95"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            <main className="container mx-auto p-6 pt-24 space-y-12 pb-24">
                {/* Hero Banner */}
                <section className="relative h-[50vh] rounded-[4rem] overflow-hidden flex items-center justify-center text-white shadow-2xl group">
                    <Image
                        src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600&q=80"
                        alt="Hero"
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-[3s] ease-out"
                        priority
                        unoptimized
                    />
                    <div className="absolute inset-0 bg-black/30" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="relative z-10 text-center space-y-10 px-4 max-w-4xl">
                        <h2 className="text-6xl md:text-8xl font-black tracking-tighter leading-none animate-fade-in-up">PLAN YOUR <br /> NEXT EXPEDITION</h2>
                        <div className="flex flex-wrap justify-center gap-6">
                            <Link href="/trips/new" className="bg-white text-gray-900 px-10 py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:scale-105 transition-transform">+ NEW TRIP</Link>
                            <Link href="/explore" className="bg-white/10 backdrop-blur-xl text-white border border-white/30 px-10 py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] hover:bg-white/20 transition-all">EXPLORE WORLD</Link>
                        </div>
                    </div>
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-10">
                        {/* Profile Card */}
                        <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-gray-50 text-center space-y-6">
                            <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-full mx-auto flex items-center justify-center text-3xl text-white font-black shadow-xl shadow-blue-100">
                                {trips.length > 0 ? 'GT' : 'T'}
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-gray-900 tracking-tighter">My Explorer</h3>
                                <div className="flex flex-col items-center gap-2 mt-2">
                                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest leading-none">{hasLoyaltyDiscount ? 'Elite Member' : 'Regular'}</p>
                                    <span className="px-3 py-1 bg-green-50 text-green-600 text-[8px] font-black uppercase tracking-tighter rounded-full border border-green-100 flex items-center gap-1">
                                        <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></span>
                                        National Citizen Card Active
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-100">
                                <div>
                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Trips</p>
                                    <p className="font-black text-xl text-gray-900">{tripCount}</p>
                                </div>
                                <div>
                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Total</p>
                                    <p className="font-black text-xl text-gray-900">${totalSpending.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>

                        {/* Recent Reviews Feed */}
                        <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-gray-50 flex flex-col space-y-8">
                            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em]">Traveler Gossip</h3>
                            <div className="space-y-8">
                                {globalReviews.length > 0 ? globalReviews.map((r, i) => (
                                    <div key={i} className="space-y-4 group/rev cursor-default">
                                        <div className="flex justify-between items-center">
                                            <p className="font-black text-[10px] text-blue-600 uppercase tracking-widest">{r.user?.name || 'Explorer'}</p>
                                            <span className="text-[10px] tracking-tighter opacity-50">{'⭐'.repeat(r.rating)}</span>
                                        </div>
                                        <p className="text-xs text-gray-500 font-bold italic leading-relaxed bg-gray-50 p-4 rounded-2xl group-hover/rev:bg-blue-50 transition-colors">"{r.comment}"</p>
                                    </div>
                                )) : (
                                    <p className="text-[10px] text-center text-gray-400 font-bold uppercase tracking-widest py-10">Quiet as a desert...</p>
                                )}
                                <Link href="/explore" className="block text-center text-[9px] font-black text-gray-400 uppercase tracking-widest hover:text-blue-600 transition-colors pt-4 border-t border-gray-100">See all stories →</Link>
                            </div>
                        </div>
                    </div>

                    {/* Main Feed */}
                    <div className="lg:col-span-3 space-y-12">
                        {/* Loyalty Progress */}
                        {hasLoyaltyDiscount ? (
                            <div className="bg-gradient-to-r from-orange-400 to-rose-400 rounded-[3rem] p-12 text-white shadow-2xl shadow-orange-100 flex flex-col md:flex-row justify-between items-center gap-10 animate-fade-in">
                                <div className="flex items-center gap-10">
                                    <div className="text-6xl animate-bounce-subtle">🎖️</div>
                                    <div>
                                        <h3 className="text-3xl font-black tracking-tighter">ELITE EXPLORER UNLOCKED</h3>
                                        <p className="text-sm font-bold opacity-90 mt-2">You now enjoy an exclusive **15% discount** on all stay bookings.</p>
                                    </div>
                                </div>
                                <div className="bg-white/20 backdrop-blur-2xl px-10 py-4 rounded-3xl font-black text-sm tracking-[0.2em] border border-white/40">LOYALTY15</div>
                            </div>
                        ) : (
                            <div className="bg-gray-900 rounded-[3rem] p-12 text-white shadow-2xl shadow-gray-200 flex flex-col md:flex-row justify-between items-center gap-10">
                                <div className="flex items-center gap-10">
                                    <div className="text-6xl">🚀</div>
                                    <div>
                                        <h3 className="text-2xl font-black tracking-tighter text-blue-400">ROAD TO ELITE STATUS</h3>
                                        <p className="text-xs font-bold opacity-70 mt-2 uppercase tracking-widest">Plan {3 - tripCount} more journeys to reach the 15% VIP discount.</p>
                                    </div>
                                </div>
                                <div className="w-full md:w-64 space-y-4">
                                    <div className="flex justify-between text-[8px] font-black uppercase tracking-widest">
                                        <span>Progress</span>
                                        <span>{Math.round((tripCount / 3) * 100)}%</span>
                                    </div>
                                    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 transition-all duration-1000 shadow-[0_0_20px_#3b82f6]" style={{ width: `${(tripCount / 3) * 100}%` }} />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                            <div>
                                <h3 className="text-4xl font-black tracking-tighter text-gray-900 leading-none">THE PINNACLE</h3>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.5em] mt-2">Curated luxury for the modern nomad</p>
                            </div>
                            <Link href="/explore" className="text-xs font-black text-blue-600 uppercase tracking-widest hover:underline decoration-2 underline-offset-8">Discover More Escapes</Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {FEATURED_PLACES.map(place => (
                                <div key={place.id} className="group relative h-96 rounded-[3rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-700 cursor-pointer">
                                    <Image
                                        src={place.image}
                                        alt={place.name}
                                        fill
                                        className="object-cover group-hover:scale-110 transition-transform duration-[2s] ease-out"
                                        unoptimized
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                    <div className="absolute bottom-10 left-10 text-white space-y-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                                        <h4 className="text-2xl font-black tracking-tighter">{place.name.toUpperCase()}</h4>
                                        <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest leading-relaxed line-clamp-2 max-w-[200px]">{place.description}</p>
                                    </div>
                                    <div className="absolute top-8 right-8 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
