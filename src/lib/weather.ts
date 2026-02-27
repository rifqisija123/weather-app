// Weather API utility using OpenWeatherMap
const API_KEY = process.env.OPENWEATHERMAP_API_KEY || '';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';

export interface WeatherData {
    city: string;
    country: string;
    lat: number;
    lon: number;
    temp: number;
    feelsLike: number;
    tempMin: number;
    tempMax: number;
    humidity: number;
    pressure: number;
    windSpeed: number;
    windDeg: number;
    description: string;
    icon: string;
    main: string;
    visibility: number;
    clouds: number;
    dt: number;
    timezone: number;
    sunrise: number;
    sunset: number;
}

export interface HourlyForecast {
    dt: number;
    temp: number;
    description: string;
    icon: string;
    main: string;
    pop: number; // probability of precipitation
}

export interface DailyForecast {
    dt: number;
    tempMin: number;
    tempMax: number;
    description: string;
    icon: string;
    main: string;
    pop: number;
}

export interface AirQualityData {
    aqi: number; // 1-5 scale
    components: {
        co: number;
        no2: number;
        o3: number;
        pm2_5: number;
        pm10: number;
    };
}

export interface UVIndexData {
    value: number;
    level: string;
}

export interface FullWeatherData {
    current: WeatherData;
    hourly: HourlyForecast[];
    daily: DailyForecast[];
    airQuality: AirQualityData | null;
    uvIndex: UVIndexData | null;
}

// Map OpenWeatherMap icon codes to Material Symbols
export function getWeatherIcon(iconCode: string, main: string): string {
    const iconMap: Record<string, string> = {
        '01d': 'sunny',
        '01n': 'dark_mode',
        '02d': 'partly_cloudy_day',
        '02n': 'nights_stay',
        '03d': 'cloud',
        '03n': 'cloud',
        '04d': 'cloud_queue',
        '04n': 'cloud_queue',
        '09d': 'rainy',
        '09n': 'rainy',
        '10d': 'rainy',
        '10n': 'rainy',
        '11d': 'thunderstorm',
        '11n': 'thunderstorm',
        '13d': 'ac_unit',
        '13n': 'ac_unit',
        '50d': 'foggy',
        '50n': 'foggy',
    };
    return iconMap[iconCode] || 'cloud';
}

export function getWeatherIconColor(main: string): string {
    const colorMap: Record<string, string> = {
        'Clear': 'text-yellow-500',
        'Clouds': 'text-slate-400',
        'Rain': 'text-blue-400',
        'Drizzle': 'text-blue-300',
        'Thunderstorm': 'text-blue-500',
        'Snow': 'text-blue-200',
        'Mist': 'text-slate-300',
        'Fog': 'text-slate-300',
        'Haze': 'text-slate-300',
    };
    return colorMap[main] || 'text-slate-400';
}

export function getWindDirection(deg: number): string {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
}

export function getUVLevel(value: number): string {
    if (value <= 2) return 'Low';
    if (value <= 5) return 'Moderate';
    if (value <= 7) return 'High';
    if (value <= 10) return 'Very High';
    return 'Extreme';
}

export function getAQILabel(aqi: number): string {
    const labels = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
    return labels[aqi] || 'Unknown';
}

export function getAQIColor(aqi: number): string {
    const colors = ['', 'text-green-500', 'text-yellow-500', 'text-orange-500', 'text-red-500', 'text-purple-500'];
    return colors[aqi] || 'text-slate-400';
}

export function getAQIBgColor(aqi: number): string {
    const colors = ['', 'bg-green-500', 'bg-yellow-500', 'bg-orange-500', 'bg-red-500', 'bg-purple-500'];
    return colors[aqi] || 'bg-slate-400';
}

async function fetchJSON(url: string) {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
        // Log the actual error body from OpenWeatherMap for debugging
        const errorBody = await res.text().catch(() => 'No body');
        const sanitizedUrl = url.replace(/appid=[^&]+/, 'appid=***');
        console.error(`[WeatherAPI] ${res.status} ${res.statusText} - URL: ${sanitizedUrl}`);
        console.error(`[WeatherAPI] Response: ${errorBody}`);
        throw new Error(`Weather API error: ${res.status} ${res.statusText}`);
    }
    return res.json();
}

export async function geocodeCity(city: string): Promise<{ lat: number; lon: number; name: string; country: string } | null> {
    try {
        const data = await fetchJSON(`${GEO_URL}/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`);
        if (data.length === 0) return null;
        return {
            lat: data[0].lat,
            lon: data[0].lon,
            name: data[0].name,
            country: data[0].country,
        };
    } catch {
        return null;
    }
}

export async function searchCities(query: string): Promise<Array<{ name: string; country: string; state?: string; lat: number; lon: number }>> {
    try {
        const data = await fetchJSON(`${GEO_URL}/direct?q=${encodeURIComponent(query)}&limit=5&appid=${API_KEY}`);
        return data.map((item: { name: string; country: string; state?: string; lat: number; lon: number }) => ({
            name: item.name,
            country: item.country,
            state: item.state,
            lat: item.lat,
            lon: item.lon,
        }));
    } catch {
        return [];
    }
}

export async function getWeatherByCoords(lat: number, lon: number): Promise<FullWeatherData | null> {
    try {
        const [currentData, forecastData, airQualityData] = await Promise.all([
            fetchJSON(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
            fetchJSON(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
            fetchJSON(`${BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`).catch(() => null),
        ]);

        const current: WeatherData = {
            city: currentData.name,
            country: currentData.sys.country,
            lat,
            lon,
            temp: Math.round(currentData.main.temp),
            feelsLike: Math.round(currentData.main.feels_like),
            tempMin: Math.round(currentData.main.temp_min),
            tempMax: Math.round(currentData.main.temp_max),
            humidity: currentData.main.humidity,
            pressure: currentData.main.pressure,
            windSpeed: Math.round(currentData.wind.speed * 3.6), // m/s to km/h
            windDeg: currentData.wind.deg,
            description: currentData.weather[0].description,
            icon: currentData.weather[0].icon,
            main: currentData.weather[0].main,
            visibility: currentData.visibility,
            clouds: currentData.clouds.all,
            dt: currentData.dt,
            timezone: currentData.timezone,
            sunrise: currentData.sys.sunrise,
            sunset: currentData.sys.sunset,
        };

        // Process hourly forecast (next 24 hours, every 3 hours from OWM free)
        const hourly: HourlyForecast[] = forecastData.list.slice(0, 8).map((item: {
            dt: number;
            main: { temp: number };
            weather: Array<{ description: string; icon: string; main: string }>;
            pop: number;
        }) => ({
            dt: item.dt,
            temp: Math.round(item.main.temp),
            description: item.weather[0].description,
            icon: item.weather[0].icon,
            main: item.weather[0].main,
            pop: item.pop,
        }));

        // Process daily forecast (group by day)
        const dailyMap = new Map<string, {
            dt: number;
            temps: number[];
            icons: string[];
            mains: string[];
            descriptions: string[];
            pops: number[];
        }>();

        forecastData.list.forEach((item: {
            dt: number;
            main: { temp: number };
            weather: Array<{ description: string; icon: string; main: string }>;
            pop: number;
        }) => {
            const date = new Date(item.dt * 1000).toISOString().split('T')[0];
            if (!dailyMap.has(date)) {
                dailyMap.set(date, { dt: item.dt, temps: [], icons: [], mains: [], descriptions: [], pops: [] });
            }
            const day = dailyMap.get(date)!;
            day.temps.push(item.main.temp);
            day.icons.push(item.weather[0].icon);
            day.mains.push(item.weather[0].main);
            day.descriptions.push(item.weather[0].description);
            day.pops.push(item.pop);
        });

        const daily: DailyForecast[] = Array.from(dailyMap.values()).slice(0, 7).map(day => ({
            dt: day.dt,
            tempMin: Math.round(Math.min(...day.temps)),
            tempMax: Math.round(Math.max(...day.temps)),
            icon: day.icons[Math.floor(day.icons.length / 2)], // midday icon
            main: day.mains[Math.floor(day.mains.length / 2)],
            description: day.descriptions[Math.floor(day.descriptions.length / 2)],
            pop: Math.max(...day.pops),
        }));

        // Air quality
        let airQuality: AirQualityData | null = null;
        if (airQualityData?.list?.[0]) {
            const aq = airQualityData.list[0];
            airQuality = {
                aqi: aq.main.aqi,
                components: {
                    co: aq.components.co,
                    no2: aq.components.no2,
                    o3: aq.components.o3,
                    pm2_5: aq.components.pm2_5,
                    pm10: aq.components.pm10,
                },
            };
        }

        // UV Index from current data (OWM doesn't provide it for free, so we estimate from clouds/time)
        const now = new Date();
        const hourOfDay = (now.getUTCHours() + current.timezone / 3600) % 24;
        const isDayTime = hourOfDay >= 6 && hourOfDay <= 18;
        const estimatedUV = isDayTime ? Math.max(1, Math.round((11 - current.clouds / 10) * (1 - Math.abs(hourOfDay - 12) / 6))) : 0;

        const uvIndex: UVIndexData = {
            value: estimatedUV,
            level: getUVLevel(estimatedUV),
        };

        return { current, hourly, daily, airQuality, uvIndex };
    } catch (error) {
        console.error('Error fetching weather data:', error);
        return null;
    }
}

export async function getWeatherByCity(city: string): Promise<FullWeatherData | null> {
    const geo = await geocodeCity(city);
    if (!geo) return null;
    return getWeatherByCoords(geo.lat, geo.lon);
}

export function formatTime(timestamp: number, timezone: number): string {
    const date = new Date((timestamp + timezone) * 1000);
    const hours = date.getUTCHours();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const h = hours % 12 || 12;
    return `${h} ${ampm}`;
}

export function formatDate(timestamp: number): string {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function getDayName(timestamp: number, index: number): string {
    if (index === 0) return 'Today';
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function celsiusToFahrenheit(c: number): number {
    return Math.round((c * 9) / 5 + 32);
}
