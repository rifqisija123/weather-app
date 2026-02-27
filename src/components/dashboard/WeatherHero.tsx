import { WeatherData, getWeatherIcon, getWeatherIconColor } from '@/lib/weather';

interface WeatherHeroProps {
    weather: WeatherData;
}

export default function WeatherHero({ weather }: WeatherHeroProps) {
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
    });

    const description =
        weather.description.charAt(0).toUpperCase() + weather.description.slice(1);

    return (
        <div className="flex-1 relative overflow-hidden rounded-2xl md:rounded-3xl bg-blue-500 text-white min-h-[240px] md:min-h-[300px] flex flex-col justify-between p-4 sm:p-6 md:p-8 group animate-fade-in">
            {/* Background gradient */}
            <div className="absolute inset-0 z-0 bg-gradient-to-br from-blue-900 via-blue-700 to-indigo-800 transition-transform duration-700 group-hover:scale-105">
                {/* Decorative elements */}
                <div className="absolute top-10 right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
                <div className="absolute bottom-10 left-10 w-32 h-32 bg-blue-400/10 rounded-full blur-2xl"></div>
                <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
            </div>

            <div className="relative z-10 flex justify-between items-start gap-2">
                <div className="min-w-0">
                    <h2 className="text-2xl sm:text-3xl font-bold mb-1 truncate">{weather.city}</h2>
                    <p className="text-blue-100 text-sm">{weather.country}</p>
                </div>
                <div className="bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full text-xs sm:text-sm font-medium border border-white/10 whitespace-nowrap shrink-0">
                    {dateStr}
                </div>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-end justify-between mt-4 sm:mt-8 gap-3 sm:gap-4">
                <div className="flex flex-col">
                    <div className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter">
                        {weather.temp}°
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                        <span
                            className={`material-symbols-outlined text-[20px] sm:text-[24px] ${getWeatherIconColor(weather.main)}`}
                        >
                            {getWeatherIcon(weather.icon, weather.main)}
                        </span>
                        <span className="text-base sm:text-xl font-medium">{description}</span>
                    </div>
                </div>
                <div className="flex flex-col items-start sm:items-end gap-1 sm:text-right w-full sm:w-auto">
                    <div className="text-sm font-medium opacity-80">
                        H: {weather.tempMax}° L: {weather.tempMin}°
                    </div>
                    <p className="text-xs sm:text-sm max-w-[250px] opacity-90">
                        Feels like {weather.feelsLike}°. {description} expected throughout
                        the day.
                    </p>
                    <div className="mt-2 sm:mt-4 flex gap-2 sm:gap-3 flex-wrap">
                        <div className="bg-white/15 backdrop-blur-md px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-medium border border-white/10 flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-xs sm:text-sm">
                                visibility
                            </span>
                            {(weather.visibility / 1000).toFixed(1)} km
                        </div>
                        <div className="bg-white/15 backdrop-blur-md px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-medium border border-white/10 flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-xs sm:text-sm">
                                compress
                            </span>
                            {weather.pressure} hPa
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
