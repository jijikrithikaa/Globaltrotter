import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

async function getUserIdFromToken() {
    const cookieStore = await cookies()
    const token = cookieStore.get('token')?.value
    if (!token) return null
    const payload = await verifyToken(token)
    return payload ? (payload.userId as string) : null
}

export async function POST(req: Request) {
    const userId = await getUserIdFromToken()
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { stayName, stayImage, cost, tripId } = await req.json()

        if (!stayName || !stayImage || !cost || !tripId) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // Verify the trip belongs to the user
        const trip = await prisma.trip.findFirst({
            where: { id: tripId, userId }
        })

        if (!trip) {
            return NextResponse.json({ error: 'Trip not found or unauthorized' }, { status: 404 })
        }

        const booking = await prisma.stayBooking.create({
            data: {
                stayName,
                stayImage,
                cost: parseFloat(cost),
                tripId
            }
        })

        return NextResponse.json(booking)
    } catch (error) {
        console.error('Failed to book stay:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
