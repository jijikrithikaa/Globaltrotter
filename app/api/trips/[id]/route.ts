import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const cookieStore = await cookies()
        const token = cookieStore.get('token')?.value

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const payload = await verifyToken(token)
        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
        }

        const trip = await prisma.trip.findFirst({
            where: {
                id,
                userId: payload.userId as string
            },
            include: {
                stops: {
                    include: {
                        activities: true
                    },
                    orderBy: {
                        order: 'asc'
                    }
                }
            }
        })

        if (!trip) {
            return NextResponse.json({ error: 'Trip not found' }, { status: 404 })
        }

        return NextResponse.json(trip)
    } catch (error) {
        console.error('Get trip error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const cookieStore = await cookies()
        const token = cookieStore.get('token')?.value

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const payload = await verifyToken(token)
        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
        }

        const { fromLocation, toLocation, startDate, endDate, budget } = await req.json()

        const trip = await prisma.trip.updateMany({
            where: {
                id,
                userId: payload.userId as string
            },
            data: {
                fromLocation,
                toLocation,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
                budget: budget ? parseFloat(budget) : undefined,
            }
        })

        if (trip.count === 0) {
            return NextResponse.json({ error: 'Trip not found' }, { status: 404 })
        }

        const updatedTrip = await prisma.trip.findUnique({
            where: { id },
            include: {
                stops: {
                    include: {
                        activities: true
                    }
                }
            }
        })

        return NextResponse.json(updatedTrip)
    } catch (error) {
        console.error('Update trip error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const cookieStore = await cookies()
        const token = cookieStore.get('token')?.value

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const payload = await verifyToken(token)
        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
        }

        const trip = await prisma.trip.deleteMany({
            where: {
                id,
                userId: payload.userId as string
            }
        })

        if (trip.count === 0) {
            return NextResponse.json({ error: 'Trip not found' }, { status: 404 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Delete trip error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
