import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function GET() {
    try {
        const cookieStore = await cookies()
        const token = cookieStore.get('token')?.value

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const payload = await verifyToken(token)
        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
        }

        const trips = await prisma.trip.findMany({
            where: { userId: payload.userId as string },
            include: {
                stops: {
                    include: {
                        activities: true
                    },
                    orderBy: {
                        order: 'asc'
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        return NextResponse.json(trips)
    } catch (error) {
        console.error('Get trips error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        const cookieStore = await cookies()
        const token = cookieStore.get('token')?.value

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const payload = await verifyToken(token)
        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
        }

        const { fromLocation, toLocation, startDate, endDate, budget, stops } = await req.json()

        if (!toLocation || !startDate || !endDate || !budget) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const trip = await prisma.trip.create({
            data: {
                fromLocation: fromLocation || 'Home',
                toLocation,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                budget: parseFloat(budget),
                userId: payload.userId as string,
                stops: stops ? {
                    create: stops.map((stop: any, index: number) => ({
                        city: stop.city,
                        order: index,
                        description: stop.description || '',
                        activities: stop.activities ? {
                            create: stop.activities.map((activity: any) => ({
                                name: activity.name,
                                cost: parseFloat(activity.cost),
                                category: activity.category || 'Sightseeing'
                            }))
                        } : undefined
                    }))
                } : undefined
            },
            include: {
                stops: {
                    include: {
                        activities: true
                    }
                }
            }
        })

        return NextResponse.json(trip, { status: 201 })
    } catch (error) {
        console.error('Create trip error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
