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

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url)
    const placeName = searchParams.get('placeName')

    if (!placeName) {
        return NextResponse.json({ error: 'placeName is required' }, { status: 400 })
    }

    try {
        const reviews = await prisma.review.findMany({
            where: { placeName },
            include: { user: { select: { name: true, email: true } } },
            orderBy: { createdAt: 'desc' }
        })
        return NextResponse.json(reviews)
    } catch (error) {
        console.error('Failed to fetch reviews:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function POST(req: Request) {
    const userId = await getUserIdFromToken()
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { placeName, rating, comment } = await req.json()

        if (!placeName || !rating || !comment) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const review = await prisma.review.create({
            data: {
                placeName,
                rating: parseInt(rating),
                comment,
                userId
            },
            include: { user: { select: { name: true } } }
        })

        return NextResponse.json(review)
    } catch (error) {
        console.error('Failed to submit review:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
