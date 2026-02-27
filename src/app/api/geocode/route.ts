import { NextRequest, NextResponse } from 'next/server';

interface NominatimResult {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
    type: string;
    address: {
        village?: string;
        town?: string;
        city?: string;
        county?: string;
        state?: string;
        country?: string;
        country_code?: string;
        suburb?: string;
        city_district?: string;
        municipality?: string;
    };
}

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.length < 2) {
        return NextResponse.json([]);
    }

    try {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=8&accept-language=id,en`,
            {
                headers: {
                    'User-Agent': 'WeatherApp/1.0',
                },
                next: { revalidate: 300 }, // Cache for 5 minutes
            }
        );

        if (!res.ok) {
            return NextResponse.json([]);
        }

        const data: NominatimResult[] = await res.json();

        const results = data.map((item) => {
            // Build a clean display name
            const parts: string[] = [];
            const addr = item.address;

            // Primary name (most specific)
            const primaryName = addr.village || addr.suburb || addr.city_district || addr.town || addr.city || addr.municipality || addr.county;
            if (primaryName) parts.push(primaryName);

            // State/Province
            if (addr.state && addr.state !== primaryName) parts.push(addr.state);

            // Country
            if (addr.country) parts.push(addr.country);

            return {
                id: item.place_id,
                displayName: parts.length > 0 ? parts.join(', ') : item.display_name,
                fullName: item.display_name,
                lat: parseFloat(item.lat),
                lon: parseFloat(item.lon),
                type: item.type,
                country: addr.country || '',
                countryCode: addr.country_code?.toUpperCase() || '',
            };
        });

        return NextResponse.json(results);
    } catch (error) {
        console.error('[Geocode] Error:', error);
        return NextResponse.json([]);
    }
}
