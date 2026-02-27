import {
    DailyForecast as DailyForecastType,
    getDayName,
    getWeatherIcon,
    getWeatherIconColor,
} from '@/lib/weather';

interface DailyForecastProps {
    daily: DailyForecastType[];
}

export default function DailyForecast({ daily }: DailyForecastProps) {
    return (
        <div className="bg-surface-light dark:bg-surface-dark p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-border-light dark:border-border-dark animate-fade-in">
            <h3 className="font-bold text-base sm:text-lg mb-4 sm:mb-6 text-text-main-light dark:text-text-main-dark">
                7-Day Forecast
            </h3>
            <div className="flex flex-col gap-3 sm:gap-4">
                {daily.map((day, index) => {
                    const desc =
                        day.main === 'Clear'
                            ? 'Sunny'
                            : day.main === 'Clouds'
                                ? 'Cloudy'
                                : day.main;
                    return (
                        <div
                            key={day.dt}
                            className="flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl px-2 py-1.5 transition-colors -mx-2"
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                            <span className="text-sm sm:text-base text-text-secondary-light dark:text-text-secondary-dark w-12 sm:w-16 font-medium">
                                {getDayName(day.dt, index)}
                            </span>
                            <div className="flex items-center gap-1.5 sm:gap-2 w-20 sm:w-28">
                                <span
                                    className={`material-symbols-outlined ${getWeatherIconColor(day.main)}`}
                                >
                                    {getWeatherIcon(day.icon, day.main)}
                                </span>
                                <span className="text-xs sm:text-sm font-medium text-text-main-light dark:text-text-main-dark">
                                    {desc}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm font-medium">
                                <span className="text-text-main-light dark:text-text-main-dark">
                                    {day.tempMax}°
                                </span>
                                <span className="text-text-secondary-light dark:text-text-secondary-dark">
                                    {day.tempMin}°
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
