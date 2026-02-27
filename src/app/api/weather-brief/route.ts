import { NextRequest, NextResponse } from 'next/server';

const API_KEY = process.env.OPENWEATHERMAP_API_KEY || '';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get('lat');
    const lon = searchParams.get('lon');

    if (!lat || !lon) {
        return NextResponse.json({ error: 'Missing lat/lon' }, { status: 400 });
    }

    // Check if API key is configured
    const hasApiKey = API_KEY && API_KEY !== 'YOUR_API_KEY_HERE' && API_KEY.length > 5;

    if (!hasApiKey) {
        // Return demo data
        const conditions = ['Berawan', 'Cerah', 'Hujan Ringan', 'Mendung'];
        const icons = ['04d', '01d', '10d', '03d'];
        const idx = Math.abs(Math.round(parseFloat(lat) + parseFloat(lon))) % conditions.length;
        return NextResponse.json({
            temp: Math.round(25 + Math.random() * 10),
            tempMax: Math.round(30 + Math.random() * 5),
            tempMin: Math.round(20 + Math.random() * 5),
            description: conditions[idx],
            main: ['Clouds', 'Clear', 'Rain', 'Clouds'][idx],
            icon: icons[idx],
            timezone: 25200, // UTC+7
            isDemo: true,
        });
    }

    try {
        const res = await fetch(
            `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}&lang=id`,
            { cache: 'no-store' }
        );

        if (!res.ok) {
            return NextResponse.json({ error: 'Weather API error' }, { status: 500 });
        }

        const data = await res.json();

        return NextResponse.json({
            temp: Math.round(data.main.temp),
            tempMax: Math.round(data.main.temp_max),
            tempMin: Math.round(data.main.temp_min),
            description: data.weather[0].description,
            main: data.weather[0].main,
            icon: data.weather[0].icon,
            timezone: data.timezone,
            isDemo: false,
        });
    } catch (error) {
        console.error('[WeatherBrief] Error:', error);
        return NextResponse.json({ error: 'Failed to fetch weather' }, { status: 500 });
    }
}
