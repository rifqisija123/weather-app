import { FullWeatherData } from './weather';

export function getDemoWeatherData(city: string = 'Jakarta'): FullWeatherData {
    const now = Math.floor(Date.now() / 1000);
    const timezone = 25200; // UTC+7 for Jakarta

    return {
        current: {
            city: city,
            country: city === 'Jakarta' ? 'ID' : city === 'Tokyo' ? 'JP' : city === 'London' ? 'GB' : city === 'New York' ? 'US' : 'XX',
            lat: -6.2,
            lon: 106.85,
            temp: 32,
            feelsLike: 35,
            tempMin: 26,
            tempMax: 34,
            humidity: 68,
            pressure: 1010,
            windSpeed: 12,
            windDeg: 45,
            description: 'partly cloudy',
            icon: '02d',
            main: 'Clouds',
            visibility: 10000,
            clouds: 40,
            dt: now,
            timezone: timezone,
            sunrise: now - 21600,
            sunset: now + 21600,
        },
        hourly: [
            { dt: now, temp: 32, description: 'partly cloudy', icon: '02d', main: 'Clouds', pop: 0.1 },
            { dt: now + 3600, temp: 33, description: 'clear sky', icon: '01d', main: 'Clear', pop: 0.05 },
            { dt: now + 7200, temp: 34, description: 'clear sky', icon: '01d', main: 'Clear', pop: 0.05 },
            { dt: now + 10800, temp: 32, description: 'overcast clouds', icon: '03d', main: 'Clouds', pop: 0.2 },
            { dt: now + 14400, temp: 30, description: 'broken clouds', icon: '04d', main: 'Clouds', pop: 0.3 },
            { dt: now + 18000, temp: 28, description: 'light rain', icon: '10d', main: 'Rain', pop: 0.65 },
            { dt: now + 21600, temp: 27, description: 'thunderstorm', icon: '11d', main: 'Thunderstorm', pop: 0.8 },
            { dt: now + 25200, temp: 26, description: 'light rain', icon: '10n', main: 'Rain', pop: 0.5 },
        ],
        daily: [
            { dt: now, tempMin: 26, tempMax: 34, description: 'clear sky', icon: '01d', main: 'Clear', pop: 0.1 },
            { dt: now + 86400, tempMin: 25, tempMax: 32, description: 'overcast clouds', icon: '03d', main: 'Clouds', pop: 0.3 },
            { dt: now + 172800, tempMin: 24, tempMax: 29, description: 'light rain', icon: '10d', main: 'Rain', pop: 0.7 },
            { dt: now + 259200, tempMin: 25, tempMax: 31, description: 'partly cloudy', icon: '02d', main: 'Clouds', pop: 0.2 },
            { dt: now + 345600, tempMin: 26, tempMax: 33, description: 'clear sky', icon: '01d', main: 'Clear', pop: 0.05 },
            { dt: now + 432000, tempMin: 25, tempMax: 30, description: 'light rain', icon: '10d', main: 'Rain', pop: 0.55 },
            { dt: now + 518400, tempMin: 24, tempMax: 31, description: 'partly cloudy', icon: '02d', main: 'Clouds', pop: 0.15 },
        ],
        airQuality: {
            aqi: 2,
            components: {
                co: 233.65,
                no2: 12.5,
                o3: 68.7,
                pm2_5: 15.3,
                pm10: 22.1,
            },
        },
        uvIndex: {
            value: 6,
            level: 'High',
        },
    };
}
