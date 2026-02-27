'use client';

import { useState, useRef } from 'react';
import {
    HourlyForecast as HourlyForecastType,
    getWeatherIcon,
    getWeatherIconColor,
    formatTime,
} from '@/lib/weather';

interface HourlyForecastProps {
    hourly: HourlyForecastType[];
    timezone: number;
}

export default function HourlyForecast({
    hourly,
    timezone,
}: HourlyForecastProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const scrollAmount = direction === 'left' ? -220 : 220;
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div className="lg:col-span-2 bg-surface-light dark:bg-surface-dark p-6 rounded-3xl border border-border-light dark:border-border-dark animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-lg text-text-main-light dark:text-text-main-dark">
                    Hourly Forecast
                </h3>
                <div className="flex gap-2">
                    <button
                        onClick={() => scroll('left')}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                        <span className="material-symbols-outlined text-sm text-text-main-light dark:text-text-main-dark">
                            chevron_left
                        </span>
                    </button>
                    <button
                        onClick={() => scroll('right')}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                        <span className="material-symbols-outlined text-sm text-text-main-light dark:text-text-main-dark">
                            chevron_right
                        </span>
                    </button>
                </div>
            </div>
            <div
                ref={scrollRef}
                className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x"
            >
                {hourly.map((hour, index) => (
                    <button
                        key={hour.dt}
                        onClick={() => setActiveIndex(index)}
                        className={`
              snap-start min-w-[100px] p-4 rounded-2xl flex flex-col items-center gap-3 transition-all duration-300 cursor-pointer
              ${index === activeIndex
                                ? 'bg-primary text-white shadow-lg shadow-blue-500/20 scale-105'
                                : 'border border-border-light dark:border-border-dark hover:bg-slate-50 dark:hover:bg-slate-800'
                            }
            `}
                    >
                        <span
                            className={`text-sm font-medium ${index === activeIndex
                                ? 'text-white'
                                : 'text-text-secondary-light dark:text-text-secondary-dark'
                                }`}
                        >
                            {index === 0 ? 'Now' : formatTime(hour.dt, timezone)}
                        </span>
                        <span
                            className={`material-symbols-outlined text-2xl ${index === activeIndex
                                ? 'text-white'
                                : getWeatherIconColor(hour.main)
                                }`}
                        >
                            {getWeatherIcon(hour.icon, hour.main)}
                        </span>
                        <span
                            className={`text-xl font-bold ${index === activeIndex
                                ? 'text-white'
                                : 'text-text-main-light dark:text-text-main-dark'
                                }`}
                        >
                            {hour.temp}°
                        </span>
                        {hour.pop > 0.1 && (
                            <span
                                className={`text-xs ${index === activeIndex ? 'text-blue-200' : 'text-blue-400'
                                    }`}
                            >
                                {Math.round(hour.pop * 100)}% 💧
                            </span>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
