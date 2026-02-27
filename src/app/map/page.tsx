'use client';

import Header from '@/components/Header';
import dynamic from 'next/dynamic';

// Dynamic import to prevent SSR issues with Leaflet
const WeatherMap = dynamic(() => import('@/components/WeatherMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-900 rounded-2xl">
            <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-3 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">Loading map...</p>
            </div>
        </div>
    ),
});

export default function MapPage() {
    return (
        <>
            <Header />
            <div className="p-3 sm:p-4 md:p-6 lg:p-8 max-w-[1400px] mx-auto w-full space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-text-main-light dark:text-text-main-dark">
                            Weather Map
                        </h2>
                        <p className="text-sm sm:text-base text-text-secondary-light dark:text-text-secondary-dark mt-1">
                            View weather conditions across the globe
                        </p>
                    </div>
                </div>

                <div className="bg-surface-light dark:bg-surface-dark rounded-2xl md:rounded-3xl border border-border-light dark:border-border-dark overflow-hidden">
                    <div className="relative w-full" style={{ height: 'calc(100vh - 200px)' }}>
                        <WeatherMap />
                    </div>
                </div>
            </div>
        </>
    );
}
