'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState, useMemo, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

// --- REUSABLE SAFE IMAGE COMPONENT ---
const SafeImage = ({ src, alt, className, fill }: { src: string, alt: string, className?: string, fill?: boolean }) => {
    const [error, setError] = useState(false)
    const fallback = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80'

    return (
        <Image
            src={error ? fallback : src}
            alt={alt}
            className={className}
            fill={fill}
            onError={() => setError(true)}
            unoptimized={src.startsWith('http')}
        />
    )
}

// --- GLOBAL DATASET (50+ REALISTIC DESTINATIONS) ---
const ALL_PLACES = [
    // --- EUROPE ---
    { id: 'e1', name: 'Paris', country: 'France', category: 'Trending', type: 'Art & Gastronomy', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80', description: 'The city of light, home to the Eiffel Tower and world-class patisseries.', rating: 4.8, lat: 48.8566, lng: 2.3522, nearby: { malls: ['Galeries Lafayette'], temples: ['Notre-Dame'], parks: ['Disneyland Paris'] }, stays: [{ name: 'Hôtel Plaza Athénée', price: 950, image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80' }, { name: 'Le Meurice', price: 850, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80' }] },
    { id: 'e2', name: 'Santorini', country: 'Greece', category: 'Trending', type: 'Romance', image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80', description: 'Breathtaking sunsets and iconic blue-domed churches.', rating: 4.9, lat: 36.3932, lng: 25.4615, nearby: { malls: ['Oia Boutique Shops'], temples: ['Panagia Church'], parks: ['Santorini Water Park'] }, stays: [{ name: 'Grace Hotel', price: 1200, image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80' }] },
    { id: 'e3', name: 'London', country: 'UK', category: 'Group Trips', type: 'History & Culture', image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80', description: 'From Big Ben to the London Eye, a city of timeless landmarks.', rating: 4.7, lat: 51.5074, lng: -0.1278, nearby: { malls: ['Harrods', 'Westfield'], temples: ['Westminster Abbey'], parks: ['Hyde Park'] }, stays: [{ name: 'The Savoy', price: 600, image: 'https://images.unsplash.com/photo-1551882319-867de997e505?w=800&q=80' }] },
    { id: 'e4', name: 'Rome', country: 'Italy', category: 'Cultural', type: 'Ancient World', image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&q=80', description: 'The Eternal City, where the Colosseum meets vibrant street life.', rating: 4.8, lat: 41.9028, lng: 12.4964, nearby: { malls: ['Galleria Alberto Sordi'], temples: ['St. Peters Basilica'], parks: ['Villa Borghese'] }, stays: [{ name: 'Hotel de Russie', price: 780, image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80' }] },
    { id: 'e5', name: 'Barcelona', country: 'Spain', category: 'Trending', type: 'Art Nouveau', image: 'https://images.unsplash.com/photo-1583997051654-820ca1bc362c?w=800&q=80', description: 'Gaudis architecture and sunset beach vibes.', rating: 4.8, lat: 41.3851, lng: 2.1734, nearby: { malls: ['Maremagnum'], temples: ['Sagrada Familia'], parks: ['Park Güell'] }, stays: [{ name: 'W Barcelona', price: 550, image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80' }] },
    { id: 'e6', name: 'Amsterdam', country: 'Netherlands', category: 'Group Trips', type: 'Venice of the North', image: 'https://images.unsplash.com/photo-1512470876302-972fad2aa9dd?w=800&q=80', description: 'Canal-side cycling and world-renowned museums.', rating: 4.6, lat: 52.3676, lng: 4.9041, nearby: { malls: ['De Bijenkorf'], temples: ['Oude Kerk'], parks: ['Vondelpark'] }, stays: [{ name: 'Pulitzer Amsterdam', price: 420, image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80' }] },
    { id: 'e7', name: 'Prague', country: 'Czech Republic', category: 'Cultural', type: 'Gothic Charm', image: 'https://images.unsplash.com/photo-1541849546-216549ae216d?w=800&q=80', description: 'The City of a Hundred Spires.', rating: 4.7, lat: 50.0755, lng: 14.4378, nearby: { malls: ['Palladium'], temples: ['St. Vitus Cathedral'], parks: ['Letna Park'] }, stays: [{ name: 'Augustine Hotel', price: 380, image: 'https://images.unsplash.com/photo-1495365200479-c4ed1d35e1aa?w=800&q=80' }] },
    { id: 'e8', name: 'Venice', country: 'Italy', category: 'Trending', type: 'Floating City', image: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=800&q=80', description: 'Romantic gondola rides through historic canals.', rating: 4.7, lat: 45.4408, lng: 12.3155, nearby: { malls: ['T Fondaco dei Tedeschi'], temples: ['St Marks Basilica'], parks: ['Giardini della Biennale'] }, stays: [{ name: 'Aman Venice', price: 1500, image: 'https://images.unsplash.com/photo-1535827848775-4c7a21340660?w=800&q=80' }] },
    { id: 'e9', name: 'Reykjavik', country: 'Iceland', category: 'Group Trips', type: 'Nature Adventure', image: 'https://images.unsplash.com/photo-1504829857797-ddff29c27947?w=800&q=80', description: 'Northern lights and geothermal wonders.', rating: 4.9, lat: 64.1466, lng: -21.9426, nearby: { malls: ['Kringlan'], temples: ['Hallgrímskirkja'], parks: ['Tjörnin'] }, stays: [{ name: 'The Retreat at Blue Lagoon', price: 1100, image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80' }] },
    { id: 'e10', name: 'Lisbon', country: 'Portugal', category: 'Trending', type: 'Coastal City', image: 'https://images.unsplash.com/photo-1585211949323-adb5b0959726?w=800&q=80', description: 'Yellow trams and hills overlooking the Tagus.', rating: 4.8, lat: 38.7223, lng: -9.1393, nearby: { malls: ['Armazéns do Chiado'], temples: ['Jerónimos Monastery'], parks: ['Parque das Nações'] }, stays: [{ name: 'Bairro Alto Hotel', price: 350, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80' }] },

    // --- ASIA ---
    { id: 'a1', name: 'Tokyo', country: 'Japan', category: 'Trending', type: 'Neon Future', image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80', description: 'A seamless blend of ancient tradition and futuristic technology.', rating: 4.9, lat: 35.6762, lng: 139.6503, nearby: { malls: ['Shibuya 109', 'Ginza Six'], temples: ['Senso-ji'], parks: ['Yoyogi Park'] }, stays: [{ name: 'Aman Tokyo', price: 1200, image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80' }] },
    { id: 'a2', name: 'Dubai', country: 'UAE', category: 'Trending', type: 'Luxury Peak', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80', description: 'Sky-high architecture and desert luxury.', rating: 4.9, lat: 25.2048, lng: 55.2708, nearby: { malls: ['Dubai Mall', 'Mall of the Emirates'], temples: ['Grand Mosque'], parks: ['IMG Worlds'] }, stays: [{ name: 'Burj Al Arab', price: 2500, image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80' }] },
    { id: 'a3', name: 'Bali', country: 'Indonesia', category: 'Kids & Family', type: 'Tropical Paradise', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80', description: 'Emerald rice fields and sacred temples.', rating: 4.8, lat: -8.4095, lng: 115.1889, nearby: { malls: ['Beachwalk Shopping Center'], temples: ['Uluwatu Temple'], parks: ['Waterbom Bali'] }, stays: [{ name: 'Four Seasons Sayan', price: 890, image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80' }] },
    { id: 'a4', name: 'Singapore', country: 'Singapore', category: 'Trending', type: 'Garden City', image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80', description: 'Sustainable urban living and hyper-modern gardens.', rating: 4.9, lat: 1.3521, lng: 103.8198, nearby: { malls: ['ION Orchard', 'Marina Bay Sands'], temples: ['Buddha Tooth Relic'], parks: ['Universal Studios'] }, stays: [{ name: 'Marina Bay Sands', price: 850, image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80' }] },
    { id: 'a5', name: 'Kyoto', country: 'Japan', category: 'Cultural', type: 'Traditional Spirit', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80', description: 'Serene Zen gardens and historic Gion district.', rating: 4.9, lat: 35.0116, lng: 135.7681, nearby: { malls: ['Kyoto Station'], temples: ['Kinkaku-ji'], parks: ['Maruyama Park'] }, stays: [{ name: 'The Ritz-Carlton Kyoto', price: 1100, image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80' }] },
    { id: 'a6', name: 'Bangkok', country: 'Thailand', category: 'Trending', type: 'Street Life', image: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=800&q=80', description: 'Vibrant markets and magnificent golden temples.', rating: 4.7, lat: 13.7563, lng: 100.5018, nearby: { malls: ['Siam Paragon'], temples: ['Wat Arun'], parks: ['Lumpini Park'] }, stays: [{ name: 'Mandarin Oriental', price: 540, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80' }] },
    { id: 'a7', name: 'Seoul', country: 'South Korea', category: 'Trending', type: 'K-Style', image: 'https://images.unsplash.com/photo-1538481199705-c71035159399?w=800&q=80', description: 'Hallyu wave meets ancient royal palaces.', rating: 4.8, lat: 37.5665, lng: 126.978, nearby: { malls: ['Myeongdong'], temples: ['Jogyesa'], parks: ['Lotte World'] }, stays: [{ name: 'The Shilla', price: 450, image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80' }] },
    { id: 'a8', name: 'Mumbai', country: 'India', category: 'Industrial Visit', type: 'Economic Hub', image: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?w=800&q=80', description: 'The Maximum City, home to Bollywood and industry icons.', rating: 4.6, lat: 19.076, lng: 72.8777, nearby: { malls: ['Phoenix Marketcity'], temples: ['Siddhivinayak'], parks: ['Sanjay Gandhi National Park'] }, stays: [{ name: 'The Taj Mahal Palace', price: 400, image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80' }] },
    { id: 'a9', name: 'Taipei', country: 'Taiwan', category: 'Group Trips', type: 'Foodie Heaven', image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80', description: 'Iconic Taipei 101 and night market street food.', rating: 4.8, lat: 25.033, lng: 121.5654, nearby: { malls: ['Taipei 101 Mall'], temples: ['Longshan Temple'], parks: ['Daan Park'] }, stays: [{ name: 'Grand Hyatt Taipei', price: 320, image: 'https://images.unsplash.com/photo-1551882319-867de997e505?w=800&q=80' }] },
    { id: 'a10', name: 'Hanoi', country: 'Vietnam', category: 'Cultural', type: 'Colonial Soul', image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80', description: 'Charming Old Quarter and Halong Bay gateway.', rating: 4.7, lat: 21.0285, lng: 105.8542, nearby: { malls: ['Trang Tien Plaza'], temples: ['One Pillar Pagoda'], parks: ['Thong Nhat Park'] }, stays: [{ name: 'Sofitel Legend Metropole', price: 480, image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80' }] },

    // --- NORTH AMERICA ---
    { id: 'n1', name: 'Orlando', country: 'USA', category: 'Kids & Family', type: 'Magical World', image: 'https://images.unsplash.com/photo-1597466765990-64ad1c35dafc?w=800&q=80', description: 'The worlds premier family vacation destination.', rating: 4.9, lat: 28.5383, lng: -81.3792, nearby: { malls: ['Mall at Millenia'], temples: ['Holy Land Experience'], parks: ['Disney World', 'Universal Studios'] }, stays: [{ name: 'Disney Grand Floridian', price: 750, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80' }] },
    { id: 'n2', name: 'Las Vegas', country: 'USA', category: 'Group Trips', type: 'Neon Oasis', image: 'https://images.unsplash.com/photo-1470076892663-af684e5a15af?w=800&q=80', description: '24-hour entertainment, luxury casinos, and world-class shows.', rating: 4.7, lat: 36.1699, lng: -115.1398, nearby: { malls: ['Caesars Forum'], temples: ['Las Vegas Temple'], parks: ['Adventuredome'] }, stays: [{ name: 'Bellagio', price: 450, image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80' }] },
    { id: 'n3', name: 'New York City', country: 'USA', category: 'Trending', type: 'Global Hub', image: 'https://images.unsplash.com/photo-1496442226666-8d4d1e62e1e9?w=800&q=80', description: 'Wall Street, Broadway, and the concrete jungle where dreams are made.', rating: 4.8, lat: 40.7128, lng: -74.006, nearby: { malls: ['Hudson Yards'], temples: ['St. Patrick Cathedral'], parks: ['Central Park'] }, stays: [{ name: 'The Plaza', price: 1100, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80' }] },
    { id: 'n4', name: 'Vancouver', country: 'Canada', category: 'Industrial Visit', type: 'Sustainability', image: 'https://images.unsplash.com/photo-1559511260-66a654ae982a?w=800&q=80', description: 'Coastal mountains and a global leader in green urban design.', rating: 4.8, lat: 49.2827, lng: -123.1207, nearby: { malls: ['Pacific Centre'], temples: ['Buddhist Temple'], parks: ['Stanley Park'] }, stays: [{ name: 'Fairmont Waterfront', price: 400, image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80' }] },
    { id: 'n5', name: 'San Francisco', country: 'USA', category: 'Trending', type: 'Tech Capital', image: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&q=80', description: 'Golden Gate Bridge and Silicon Valley innovation.', rating: 4.8, lat: 37.7749, lng: -122.4194, nearby: { malls: ['Union Square'], temples: ['Grace Cathedral'], parks: ['Golden Gate Park'] }, stays: [{ name: 'Fairmont San Francisco', price: 580, image: 'https://images.unsplash.com/photo-1551882319-867de997e505?w=800&q=80' }] },
    { id: 'n6', name: 'Tulum', country: 'Mexico', category: 'Trending', type: 'Boho Chic', image: 'https://images.unsplash.com/photo-1518548419970-58e3b40e9bc4?w=800&q=80', description: 'Mayan ruins overlooking turquoise Caribbean waters.', rating: 4.9, lat: 20.2114, lng: -87.4654, nearby: { malls: ['Chedraui Selecto'], temples: ['Castillo Ruin'], parks: ['Sian Ka\'an'] }, stays: [{ name: 'Azulik', price: 1800, image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80' }] },

    // --- SOUTH AMERICA ---
    { id: 's1', name: 'Rio de Janeiro', country: 'Brazil', category: 'Trending', type: 'Carnival & Beach', image: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=800&q=80', description: 'Christ the Redeemer and vibrant samba rhythms.', rating: 4.8, lat: -22.9068, lng: -43.1729, nearby: { malls: ['Rio Sul'], temples: ['Candelária Church'], parks: ['Tijuca Forest'] }, stays: [{ name: 'Belmond Copacabana', price: 620, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80' }] },
    { id: 's2', name: 'Cusco', country: 'Peru', category: 'Cultural', type: 'Inca Trail', image: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800&q=80', description: 'Gateway to Machu Picchu and lost Inca civilizations.', rating: 4.9, lat: -13.5319, lng: -71.9675, nearby: { malls: ['Real Plaza'], temples: ['Cusco Cathedral'], parks: ['Sacsayhuamán'] }, stays: [{ name: 'Belmond Monasterio', price: 540, image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80' }] },

    // --- AFRICA ---
    { id: 'af1', name: 'Cairo', country: 'Egypt', category: 'Cultural', type: 'Ancient Sands', image: 'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?w=800&q=80', description: 'The Great Pyramids and the timeless Nile River.', rating: 4.7, lat: 30.0444, lng: 31.2357, nearby: { malls: ['Mall of Egypt'], temples: ['Al-Azhar Mosque'], parks: ['Al-Azhar Park'] }, stays: [{ name: 'Mena House Hotel', price: 420, image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80' }] },
    { id: 'af2', name: 'Cape Town', country: 'South Africa', category: 'Trending', type: 'Atlantic Escape', image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=800&q=80', description: 'Table Mountain and world-famous wine estates.', rating: 4.8, lat: -33.9249, lng: 18.4241, nearby: { malls: ['Waterfront'], temples: ['St. Georges'], parks: ['Kirstenbosch'] }, stays: [{ name: 'The Silo Hotel', price: 1300, image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80' }] },

    // --- OCEANIA ---
    { id: 'o1', name: 'Sydney', country: 'Australia', category: 'Trending', type: 'Harbor Life', image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&q=80', description: 'Opera House, Bondi Beach, and vibrant Aussie spirit.', rating: 4.8, lat: -33.8688, lng: 151.2093, nearby: { malls: ['Westfield Sydney'], temples: ['St Marys Basilica'], parks: ['Luna Park'] }, stays: [{ name: 'Park Hyatt Sydney', price: 1400, image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80' }] },
    { id: 'o2', name: 'Queenstown', country: 'New Zealand', category: 'Group Trips', type: 'Adventure Hub', image: 'https://images.unsplash.com/photo-1589802829985-817e51181b92?w=800&q=80', description: 'The bungee jumping capital of the world.', rating: 4.9, lat: -45.0312, lng: 168.6626, nearby: { malls: ['O\'Connells'], temples: ['St Peter\'s'], parks: ['Skyline'] }, stays: [{ name: 'Eichardt\'s Private Hotel', price: 920, image: 'https://images.unsplash.com/photo-1495365200479-c4ed1d35e1aa?w=800&q=80' }] },
]

export default function ExplorePage() {
    const [searchQuery, setSearchQuery] = useState('')
    const [activeCategory, setActiveCategory] = useState('All')
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid')
    const [selectedPlace, setSelectedPlace] = useState<any>(null)
    const [reviews, setReviews] = useState<any[]>([])
    const [reviewLoading, setReviewLoading] = useState(false)
    const [userTrips, setUserTrips] = useState<any[]>([])
    const [selectedTripId, setSelectedTripId] = useState('')
    const [bookingLoading, setBookingLoading] = useState<string | null>(null)
    const [comment, setComment] = useState('')
    const [rating, setRating] = useState(5)
    const searchRef = useRef<HTMLDivElement>(null)

    const CATEGORIES = ['All', 'Trending', 'Kids & Family', 'Industrial Visit', 'Group Trips', 'Cultural']

    const filteredPlaces = useMemo(() => {
        const query = searchQuery.toLowerCase()
        return ALL_PLACES.filter(place => {
            const matchesSearch = place.name.toLowerCase().includes(query) ||
                place.country.toLowerCase().includes(query)
            const matchesCategory = activeCategory === 'All' || place.category === activeCategory
            return matchesSearch && matchesCategory
        })
    }, [searchQuery, activeCategory])

    const suggestions = useMemo(() => {
        if (!searchQuery) return []
        return ALL_PLACES.filter(place =>
            place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            place.country.toLowerCase().includes(searchQuery.toLowerCase())
        ).slice(0, 5)
    }, [searchQuery])

    useEffect(() => {
        if (selectedPlace) {
            fetchReviews(selectedPlace.name)
            fetchUserTrips()
        }
    }, [selectedPlace])

    const fetchReviews = async (placeName: string) => {
        setReviewLoading(true)
        try {
            const res = await fetch(`/api/reviews?placeName=${encodeURIComponent(placeName)}`)
            if (res.ok) {
                const data = await res.json()
                setReviews(Array.isArray(data) ? data : [])
            }
        } catch (err) {
            console.error('Failed to fetch reviews', err)
        } finally {
            setReviewLoading(false)
        }
    }

    const fetchUserTrips = async () => {
        try {
            const res = await fetch('/api/trips')
            if (res.ok) {
                const data = await res.json()
                const trips = Array.isArray(data) ? data : []
                setUserTrips(trips)
                if (trips.length > 0) setSelectedTripId(trips[0].id)
            }
        } catch (err) {
            console.error('Failed to fetch trips', err)
        }
    }

    const handleReviewSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!comment) return
        try {
            const res = await fetch('/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ placeName: selectedPlace.name, rating, comment })
            })
            if (res.ok) {
                setComment('')
                fetchReviews(selectedPlace.name)
            }
        } catch (err) {
            console.error('Failed to submit review', err)
        }
    }

    const handleRoomBooking = async (stay: any) => {
        if (!selectedTripId) {
            alert('Please select a trip to associate this booking with.')
            return
        }
        setBookingLoading(stay.name)
        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    stayName: stay.name,
                    stayImage: stay.image,
                    cost: String(stay.price),
                    tripId: selectedTripId
                })
            })
            if (res.ok) {
                alert(`Successfully booked ${stay.name}!`)
            } else {
                alert('Failed to book stay. Please ensure you are logged in.')
            }
        } catch (err) {
            console.error('Booking failed', err)
        } finally {
            setBookingLoading(null)
        }
    }

    return (
        <div className="min-h-screen bg-[#fafafa]">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-[100] bg-white/70 backdrop-blur-2xl border-b border-gray-100 p-4">
                <div className="container mx-auto flex justify-between items-center">
                    <Link href="/dashboard" className="text-2xl font-black bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 bg-clip-text text-transparent tracking-tighter">
                        GLOBAL TROTTER
                    </Link>
                    <div className="flex gap-8 items-center">
                        {['Dashboard', 'Explore', 'Trips'].map(link => (
                            <Link
                                key={link}
                                href={link === 'Dashboard' ? '/dashboard' : `/${link.toLowerCase()}`}
                                className={`text-sm font-bold tracking-tight ${link === 'Explore' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-900 transition-colors'}`}
                            >
                                {link}
                            </Link>
                        ))}
                    </div>
                </div>
            </nav>

            <header className="relative h-[45vh] flex items-center justify-center pt-20 overflow-hidden">
                <Image src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600&q=80" alt="Hero" fill className="object-cover scale-105" priority unoptimized />
                <div className="absolute inset-0 bg-black/20" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#fafafa]" />
                <div className="relative z-10 text-center text-white px-4 w-full max-w-4xl space-y-8 animate-fade-in-up">
                    <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-tight drop-shadow-2xl">THE WORLD <br /> AWAITS</h1>
                    <div className="relative max-w-2xl mx-auto" ref={searchRef}>
                        <div className="flex items-center bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-2 pr-4 transition-all focus-within:scale-[1.02]">
                            <input
                                type="text"
                                placeholder="Where would you like to go?"
                                className="w-full px-6 py-4 text-gray-800 rounded-xl outline-none text-lg font-medium"
                                value={searchQuery}
                                onFocus={() => setShowSuggestions(true)}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <div className="bg-blue-600 p-3 rounded-xl text-white shadow-lg shadow-blue-200">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </div>
                        </div>
                        {showSuggestions && suggestions.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-4 bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl overflow-hidden z-[1000] border border-white/50 animate-fade-in">
                                {suggestions.map(s => (
                                    <button
                                        key={s.id}
                                        onClick={() => { setSearchQuery(s.name); setShowSuggestions(false); }}
                                        className="w-full px-6 py-4 hover:bg-white transition-colors text-left flex items-center gap-5 group"
                                    >
                                        <div className="w-14 h-14 rounded-2xl overflow-hidden relative shadow-md group-hover:scale-110 transition-transform">
                                            <SafeImage src={s.image} alt={s.name} fill />
                                        </div>
                                        <div>
                                            <p className="font-extrabold text-gray-900 group-hover:text-blue-600 transition-colors">{s.name}</p>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{s.country}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="container mx-auto p-6 py-16">
                <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8">
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar w-full md:w-auto">
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-8 py-3 rounded-2xl text-xs font-black tracking-widest uppercase transition-all whitespace-nowrap ${activeCategory === cat ? 'bg-blue-600 text-white shadow-xl shadow-blue-100 scale-105' : 'bg-white text-gray-400 border border-gray-100 hover:border-blue-200 hover:text-blue-600'}`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                    <div className="bg-white p-1.5 rounded-2xl flex border border-gray-100 shadow-sm">
                        <button onClick={() => setViewMode('grid')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase transition-all ${viewMode === 'grid' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-900'}`}>Gallery</button>
                        <button onClick={() => setViewMode('map')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase transition-all ${viewMode === 'map' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-900'}`}>Map</button>
                    </div>
                </div>

                {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                        {filteredPlaces.map(place => (
                            <div
                                key={place.id}
                                className="group relative bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] transition-all duration-700 cursor-pointer border border-gray-50 flex flex-col"
                                onClick={() => setSelectedPlace(place)}
                            >
                                <div className="relative h-80 overflow-hidden">
                                    <SafeImage src={place.image} alt={place.name} fill className="object-cover group-hover:scale-110 transition-transform duration-[1.5s] ease-out" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                    <div className="absolute top-6 left-6">
                                        <span className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl text-[9px] font-black text-blue-600 shadow-sm uppercase tracking-widest">{place.category}</span>
                                    </div>
                                    <div className="absolute bottom-6 left-6 text-white translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                                        <p className="text-sm font-bold italic line-clamp-2">{place.type}</p>
                                    </div>
                                </div>
                                <div className="p-8 flex-1 flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-2xl font-black tracking-tighter text-gray-900">{place.name}</h3>
                                            <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                                                <span className="text-yellow-600 text-xs font-black">⭐ {place.rating}</span>
                                            </div>
                                        </div>
                                        <p className="text-gray-400 text-sm font-medium leading-relaxed line-clamp-2">{place.description}</p>
                                    </div>
                                    <div className="pt-8 border-t border-gray-50 mt-8 flex justify-between items-center group-hover:border-blue-50 transition-colors">
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{place.country}</span>
                                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all transform group-hover:rotate-45">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="h-[75vh] bg-blue-50 rounded-[4rem] relative overflow-hidden border-8 border-white shadow-2xl">
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20" />
                        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-xl px-10 py-4 rounded-3xl shadow-xl border border-white/50 text-center">
                            <p className="text-xs font-black text-blue-600 uppercase tracking-[0.3em]">Interactive Global Explorer</p>
                        </div>
                        {filteredPlaces.map((place) => (
                            <div
                                key={place.id}
                                className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center cursor-pointer group"
                                style={{
                                    left: `${((place.lng + 180) / 360) * 100}%`,
                                    top: `${((90 - place.lat) / 180) * 100}%`
                                }}
                                onClick={() => setSelectedPlace(place)}
                            >
                                <div className="absolute w-full h-full bg-blue-600 rounded-full opacity-20 scale-150 group-hover:scale-[3] transition-transform duration-500 animate-pulse" />
                                <div className="relative w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg group-hover:scale-125 transition-all" />
                                <div className="absolute top-10 whitespace-nowrap bg-gray-900 text-white text-[10px] font-black px-4 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none shadow-2xl translate-y-2 group-hover:translate-y-0">
                                    {place.name.toUpperCase()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* City Spotlight Modal */}
                {selectedPlace && (
                    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 md:p-8 animate-fade-in">
                        <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-2xl" onClick={() => setSelectedPlace(null)} />
                        <div className="relative bg-[#fafafa] w-full max-w-7xl h-[95vh] md:h-[90vh] rounded-[4rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.3)] flex flex-col md:flex-row border border-white/20">

                            {/* Left Image Section */}
                            <div className="w-full md:w-5/12 relative group h-1/2 md:h-full">
                                <SafeImage src={selectedPlace.image} alt={selectedPlace.name} fill className="object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-80" />
                                <div className="absolute top-10 left-10 text-white/50 font-black text-xs uppercase tracking-[0.5em]">{selectedPlace.country}</div>
                                <div className="absolute bottom-16 left-16 text-white right-16 space-y-4">
                                    <h2 className="text-6xl md:text-8xl font-black tracking-tighter leading-none">{selectedPlace.name.split(' ')[0]} <br /> <span className="text-white/40">{selectedPlace.name.split(' ')[1] || ''}</span></h2>
                                    <div className="flex items-center gap-4">
                                        <div className="px-6 py-2 bg-white/20 backdrop-blur-xl border border-white/30 rounded-full text-xs font-bold tracking-widest uppercase">{selectedPlace.category}</div>
                                        <div className="text-yellow-400 font-black flex items-center gap-1">⭐ {selectedPlace.rating}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Content Section */}
                            <div className="w-full md:w-7/12 p-8 md:p-16 overflow-y-auto no-scrollbar flex flex-col space-y-16">
                                <div className="flex justify-between items-center">
                                    <nav className="flex gap-10">
                                        {['Experience', 'Lodging', 'Feedback'].map(tab => (
                                            <button key={tab} className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-900 border-b-2 border-blue-600 pb-2">{tab}</button>
                                        ))}
                                    </nav>
                                    <button onClick={() => setSelectedPlace(null)} className="p-4 bg-white rounded-3xl shadow-xl hover:bg-gray-50 transition-all border border-gray-100">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                </div>

                                <section className="space-y-6">
                                    <p className="text-2xl font-bold text-gray-900 leading-tight italic">"{selectedPlace.description}"</p>
                                    <div className="flex flex-wrap gap-4">
                                        {Object.entries(selectedPlace.nearby).map(([key, items]: [string, any]) => (
                                            <div key={key} className="bg-white p-6 rounded-[2rem] border border-gray-100 flex-1 min-w-[140px] shadow-sm transform hover:-translate-y-1 transition-all">
                                                <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest mb-4">{key}</p>
                                                <ul className="space-y-2">
                                                    {items.map((item: string) => (
                                                        <li key={item} className="text-sm font-bold text-gray-800 flex items-center gap-2">
                                                            <div className="w-1 h-1 bg-gray-200 rounded-full" /> {item}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section>
                                    <div className="flex justify-between items-center mb-8">
                                        <h4 className="text-3xl font-black tracking-tighter">Elite Escapes</h4>
                                        {userTrips.length > 0 && (
                                            <div className="flex items-center gap-4 bg-gray-100 p-2 rounded-2xl">
                                                <span className="text-[9px] font-black text-gray-400 pl-4 uppercase tracking-widest">Linked Trip:</span>
                                                <select
                                                    className="bg-white text-xs font-black px-6 py-2 rounded-xl shadow-sm outline-none border border-gray-100"
                                                    value={selectedTripId}
                                                    onChange={(e) => setSelectedTripId(e.target.value)}
                                                >
                                                    {userTrips.map(t => <option key={t.id} value={t.id}>{t.fromLocation} → {t.toLocation}</option>)}
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                        {selectedPlace.stays?.map((stay: any) => (
                                            <div key={stay.name} className="group/stay bg-white rounded-[3rem] overflow-hidden border border-gray-50 shadow-xl transition-all hover:shadow-2xl">
                                                <div className="relative h-48 overflow-hidden">
                                                    <SafeImage src={stay.image} alt={stay.name} fill className="object-cover group-hover/stay:scale-110 transition-transform duration-700" />
                                                    <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full font-black text-blue-600 text-sm shadow-xl">${stay.price} <span className="text-[8px] text-gray-400">/night</span></div>
                                                </div>
                                                <div className="p-8 space-y-6">
                                                    <div>
                                                        <h5 className="text-xl font-black text-gray-900 mb-1">{stay.name}</h5>
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Premium Collection</p>
                                                    </div>
                                                    <button
                                                        onClick={() => handleRoomBooking(stay)}
                                                        disabled={bookingLoading === stay.name}
                                                        className="w-full py-4 bg-gray-900 text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-black transition-all disabled:opacity-50 shadow-xl active:scale-95"
                                                    >
                                                        {bookingLoading === stay.name ? 'Processing Art...' : 'Confirm Suite'}
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section className="space-y-10 pt-16 border-t border-gray-100">
                                    <h4 className="text-3xl font-black tracking-tighter">Traveler Chronicles</h4>
                                    <div className="grid grid-cols-1 gap-6">
                                        {reviewLoading ? (
                                            <div className="animate-pulse flex gap-6 p-8 bg-white rounded-3xl">
                                                <div className="w-12 h-12 bg-gray-100 rounded-full" />
                                                <div className="flex-1 space-y-4">
                                                    <div className="h-4 bg-gray-100 rounded w-1/4" />
                                                    <div className="h-4 bg-gray-100 rounded w-full" />
                                                </div>
                                            </div>
                                        ) : reviews.length > 0 ? (
                                            reviews.map(r => (
                                                <div key={r.id} className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-50 flex gap-8 group/rev transition-all hover:bg-blue-50/30">
                                                    <div className="w-16 h-16 rounded-3xl bg-gray-100 flex items-center justify-center text-2xl font-black text-gray-300 shrink-0">
                                                        {r.user?.name?.[0] || 'E'}
                                                    </div>
                                                    <div className="space-y-4 w-full">
                                                        <div className="flex justify-between items-center">
                                                            <div>
                                                                <p className="font-black text-gray-900 text-sm">{r.user?.name || 'Explorer'}</p>
                                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(r.createdAt).toLocaleDateString()}</p>
                                                            </div>
                                                            <div className="flex gap-1 text-[8px] tracking-tighter">
                                                                {'⭐'.repeat(r.rating)}
                                                            </div>
                                                        </div>
                                                        <p className="text-gray-600 text-sm leading-relaxed font-medium italic">"{r.comment}"</p>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="bg-white p-16 rounded-[4rem] text-center border border-dashed border-gray-200">
                                                <p className="text-gray-400 italic font-bold">Your story begins here. Be the first to chronicle your journey.</p>
                                            </div>
                                        )}
                                    </div>

                                    <form onSubmit={handleReviewSubmit} className="bg-white p-12 rounded-[4rem] border border-gray-100 shadow-2xl space-y-8 animate-fade-in">
                                        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                            <h5 className="text-2xl font-black tracking-tighter">Add to the Chronicle</h5>
                                            <div className="flex gap-2 bg-gray-50 p-3 rounded-2xl">
                                                {[1, 2, 3, 4, 5].map(n => (
                                                    <button key={n} type="button" onClick={() => setRating(n)} className={`text-2xl transform transition-all hover:scale-125 ${rating >= n ? 'grayscale-0' : 'grayscale opacity-30 shadow-none'}`}>⭐</button>
                                                ))}
                                            </div>
                                        </div>
                                        <textarea
                                            placeholder="The world is curious about your experience..."
                                            className="w-full bg-gray-50 border-none rounded-[2rem] p-8 text-sm font-medium outline-none h-40 resize-none transition-all focus:bg-white focus:shadow-inner"
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                        />
                                        <button className="w-full py-5 bg-blue-600 text-white font-black tracking-[0.3em] uppercase rounded-3xl hover:bg-blue-700 shadow-2xl shadow-blue-200 transition-all active:scale-[0.98]" type="submit">Post to Experience Hub</button>
                                    </form>
                                </section>

                                <div className="pt-20">
                                    <Link
                                        href={`/trips/new?dest=${encodeURIComponent(selectedPlace.name)}`}
                                        className="group block w-full text-center py-8 bg-gray-900 text-white font-black tracking-[0.4em] uppercase rounded-[2.5rem] shadow-2xl hover:bg-black transition-all flex items-center justify-center gap-6"
                                    >
                                        Map Full Expedition
                                        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center transition-transform group-hover:rotate-45">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                        </div>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <footer className="bg-white border-t border-gray-100 py-20">
                <div className="container mx-auto px-6 text-center space-y-10">
                    <h2 className="text-4xl font-black tracking-tighter bg-gradient-to-r from-gray-900 to-gray-400 bg-clip-text text-transparent">GLOBAL TROTTER</h2>
                    <p className="text-gray-400 text-xs font-black uppercase tracking-[0.5em]">Curated by Dreamers. Mapped for Navigators.</p>
                </div>
            </footer>
        </div>
    )
}
