import {
    AirQualityData,
    UVIndexData,
    WeatherData,
    getAQILabel,
    getAQIBgColor,
    getWindDirection,
} from '@/lib/weather';

interface WeatherWidgetsProps {
    weather: WeatherData;
    airQuality: AirQualityData | null;
    uvIndex: UVIndexData | null;
}

export default function WeatherWidgets({
    weather,
    airQuality,
    uvIndex,
}: WeatherWidgetsProps) {
    const aqiLabel = airQuality ? getAQILabel(airQuality.aqi) : 'N/A';
    const aqiBgColor = airQuality ? getAQIBgColor(airQuality.aqi) : 'bg-slate-400';
    const aqiPercent = airQuality ? (airQuality.aqi / 5) * 100 : 0;

    const uvPercent = uvIndex ? (uvIndex.value / 11) * 100 : 0;

    return (
        <div className="w-full lg:w-[380px] grid grid-cols-2 gap-3 md:gap-4">
            {/* Air Quality */}
            <div className="bg-surface-light dark:bg-surface-dark p-3.5 sm:p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col justify-between animate-slide-in hover:shadow-lg transition-shadow duration-300">
                <div className="flex justify-between items-start mb-2">
                    <span className="text-xs sm:text-sm text-text-secondary-light dark:text-text-secondary-dark font-medium">
                        Air Quality
                    </span>
                    <span className="material-symbols-outlined text-green-500 text-[20px] sm:text-[24px]">waves</span>
                </div>
                <div>
                    <div className="text-xl sm:text-2xl font-bold text-text-main-light dark:text-text-main-dark">
                        {aqiLabel}
                    </div>
                    <div className="text-[10px] sm:text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
                        AQI: {airQuality ? airQuality.aqi * 20 : 'N/A'}
                    </div>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full mt-3 sm:mt-4 overflow-hidden">
                    <div
                        className={`${aqiBgColor} h-full rounded-full transition-all duration-700`}
                        style={{ width: `${aqiPercent}%` }}
                    ></div>
                </div>
            </div>

            {/* UV Index */}
            <div className="bg-surface-light dark:bg-surface-dark p-3.5 sm:p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col justify-between animate-slide-in hover:shadow-lg transition-shadow duration-300" style={{ animationDelay: '0.1s' }}>
                <div className="flex justify-between items-start mb-2">
                    <span className="text-xs sm:text-sm text-text-secondary-light dark:text-text-secondary-dark font-medium">
                        UV Index
                    </span>
                    <span className="material-symbols-outlined text-orange-500 text-[20px] sm:text-[24px]">
                        wb_sunny
                    </span>
                </div>
                <div>
                    <div className="text-xl sm:text-2xl font-bold text-text-main-light dark:text-text-main-dark">
                        {uvIndex?.level || 'N/A'}
                    </div>
                    <div className="text-[10px] sm:text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
                        Level {uvIndex?.value || 0}
                    </div>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full mt-3 sm:mt-4 overflow-hidden">
                    <div
                        className="bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 h-full rounded-full transition-all duration-700"
                        style={{ width: `${uvPercent}%` }}
                    ></div>
                </div>
            </div>

            {/* Wind */}
            <div className="bg-surface-light dark:bg-surface-dark p-3.5 sm:p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col justify-between animate-slide-in hover:shadow-lg transition-shadow duration-300" style={{ animationDelay: '0.2s' }}>
                <div className="flex justify-between items-start mb-2">
                    <span className="text-xs sm:text-sm text-text-secondary-light dark:text-text-secondary-dark font-medium">
                        Wind
                    </span>
                    <span className="material-symbols-outlined text-blue-400 text-[20px] sm:text-[24px]">air</span>
                </div>
                <div>
                    <div className="text-xl sm:text-2xl font-bold text-text-main-light dark:text-text-main-dark">
                        {weather.windSpeed}{' '}
                        <span className="text-[10px] sm:text-sm font-normal text-text-secondary-light dark:text-text-secondary-dark">
                            km/h
                        </span>
                    </div>
                    <div className="text-[10px] sm:text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
                        Direction: {getWindDirection(weather.windDeg)}
                    </div>
                </div>
            </div>

            {/* Humidity */}
            <div className="bg-surface-light dark:bg-surface-dark p-3.5 sm:p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col justify-between animate-slide-in hover:shadow-lg transition-shadow duration-300" style={{ animationDelay: '0.3s' }}>
                <div className="flex justify-between items-start mb-2">
                    <span className="text-xs sm:text-sm text-text-secondary-light dark:text-text-secondary-dark font-medium">
                        Humidity
                    </span>
                    <span className="material-symbols-outlined text-blue-600 text-[20px] sm:text-[24px]">
                        humidity_percentage
                    </span>
                </div>
                <div>
                    <div className="text-xl sm:text-2xl font-bold text-text-main-light dark:text-text-main-dark">
                        {weather.humidity}%
                    </div>
                    <div className="text-[10px] sm:text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
                        Dew point: {Math.round(weather.temp - (100 - weather.humidity) / 5)}°
                    </div>
                </div>
            </div>
        </div>
    );
}
