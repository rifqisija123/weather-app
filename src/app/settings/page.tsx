import Header from '@/components/Header';

export default function SettingsPage() {
    return (
        <>
            <Header />
            <div className="p-4 md:p-6 lg:p-8 max-w-[800px] mx-auto w-full space-y-6">
                <div>
                    <h2 className="text-2xl font-bold text-text-main-light dark:text-text-main-dark">
                        Settings
                    </h2>
                    <p className="text-text-secondary-light dark:text-text-secondary-dark mt-1">
                        Customize your weather dashboard experience
                    </p>
                </div>

                {/* Appearance */}
                <div className="bg-surface-light dark:bg-surface-dark rounded-3xl border border-border-light dark:border-border-dark p-6 space-y-6">
                    <h3 className="font-bold text-lg text-text-main-light dark:text-text-main-dark flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">palette</span>
                        Appearance
                    </h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium text-text-main-light dark:text-text-main-dark">
                                    Theme
                                </p>
                                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                    Toggle between light and dark mode using the floating button
                                </p>
                            </div>
                            <div className="flex items-center gap-2 bg-background-light dark:bg-background-dark rounded-xl px-3 py-2">
                                <span className="material-symbols-outlined text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                    dark_mode
                                </span>
                                <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                    /
                                </span>
                                <span className="material-symbols-outlined text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                    light_mode
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Units */}
                <div className="bg-surface-light dark:bg-surface-dark rounded-3xl border border-border-light dark:border-border-dark p-6 space-y-6">
                    <h3 className="font-bold text-lg text-text-main-light dark:text-text-main-dark flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">
                            thermostat
                        </span>
                        Units & Measurement
                    </h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium text-text-main-light dark:text-text-main-dark">
                                    Temperature
                                </p>
                                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                    Choose your preferred scale
                                </p>
                            </div>
                            <div className="flex bg-background-light dark:bg-background-dark rounded-xl overflow-hidden">
                                <button className="px-4 py-2 text-sm font-medium bg-primary text-white">
                                    °C
                                </button>
                                <button className="px-4 py-2 text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                                    °F
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium text-text-main-light dark:text-text-main-dark">
                                    Wind Speed
                                </p>
                                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                    Choose your preferred unit
                                </p>
                            </div>
                            <div className="flex bg-background-light dark:bg-background-dark rounded-xl overflow-hidden">
                                <button className="px-4 py-2 text-sm font-medium bg-primary text-white">
                                    km/h
                                </button>
                                <button className="px-4 py-2 text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                                    mph
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notifications */}
                <div className="bg-surface-light dark:bg-surface-dark rounded-3xl border border-border-light dark:border-border-dark p-6 space-y-6">
                    <h3 className="font-bold text-lg text-text-main-light dark:text-text-main-dark flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">
                            notifications
                        </span>
                        Notifications
                    </h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium text-text-main-light dark:text-text-main-dark">
                                    Severe Weather Alerts
                                </p>
                                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                    Get notified about extreme weather conditions
                                </p>
                            </div>
                            <div className="w-12 h-7 bg-primary rounded-full relative cursor-pointer">
                                <div className="absolute top-0.5 right-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform"></div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium text-text-main-light dark:text-text-main-dark">
                                    Daily Summary
                                </p>
                                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                    Receive a daily weather summary each morning
                                </p>
                            </div>
                            <div className="w-12 h-7 bg-slate-300 dark:bg-slate-600 rounded-full relative cursor-pointer">
                                <div className="absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* About */}
                <div className="bg-surface-light dark:bg-surface-dark rounded-3xl border border-border-light dark:border-border-dark p-6 space-y-4">
                    <h3 className="font-bold text-lg text-text-main-light dark:text-text-main-dark flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">info</span>
                        About
                    </h3>
                    <div className="space-y-2 text-sm text-text-secondary-light dark:text-text-secondary-dark">
                        <p>
                            <span className="font-medium text-text-main-light dark:text-text-main-dark">
                                WeatherApp
                            </span>{' '}
                            v1.0.0
                        </p>
                        <p>
                            Weather data provided by{' '}
                            <a
                                href="https://openweathermap.org"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                            >
                                OpenWeatherMap
                            </a>
                        </p>
                        <p>Built with Next.js, Tailwind CSS, and Prisma</p>
                    </div>
                </div>
            </div>
        </>
    );
}
