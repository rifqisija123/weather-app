import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const locations = await prisma.savedLocation.findMany({
            orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json(locations);
    } catch (error) {
        console.error('Error fetching locations:', error);
        return NextResponse.json(
            { error: 'Failed to fetch locations' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, country, lat, lon } = body;

        if (!name || !country || lat === undefined || lon === undefined) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Check for duplicates
        const existing = await prisma.savedLocation.findFirst({
            where: { name, country },
        });

        if (existing) {
            return NextResponse.json(
                { error: 'Location already saved' },
                { status: 409 }
            );
        }

        const location = await prisma.savedLocation.create({
            data: { name, country, lat, lon },
        });

        return NextResponse.json(location, { status: 201 });
    } catch (error) {
        console.error('Error saving location:', error);
        return NextResponse.json(
            { error: 'Failed to save location' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Missing id' }, { status: 400 });
        }

        await prisma.savedLocation.delete({
            where: { id: parseInt(id) },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting location:', error);
        return NextResponse.json(
            { error: 'Failed to delete location' },
            { status: 500 }
        );
    }
}
