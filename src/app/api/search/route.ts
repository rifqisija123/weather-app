import { NextRequest, NextResponse } from 'next/server';
import { searchCities } from '@/lib/weather';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.length < 2) {
        return NextResponse.json([]);
    }

    const results = await searchCities(query);
    return NextResponse.json(results);
}
