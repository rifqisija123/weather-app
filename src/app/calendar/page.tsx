import Header from '@/components/Header';

export default function CalendarPage() {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const currentMonth = today.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

    // Generate calendar days for current month
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday-based
    const daysInMonth = lastDay.getDate();

    const calendarDays: (number | null)[] = [];
    for (let i = 0; i < startOffset; i++) calendarDays.push(null);
    for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

    // Simulated weather icons for each day
    const weatherIcons = [
        'sunny', 'partly_cloudy_day', 'cloud', 'rainy', 'sunny',
        'partly_cloudy_day', 'thunderstorm', 'sunny', 'cloud', 'rainy',
        'sunny', 'sunny', 'partly_cloudy_day', 'cloud', 'rainy',
        'sunny', 'partly_cloudy_day', 'sunny', 'cloud', 'rainy',
        'sunny', 'partly_cloudy_day', 'thunderstorm', 'sunny', 'cloud',
        'rainy', 'sunny', 'partly_cloudy_day', 'sunny', 'cloud', 'rainy',
    ];

    return (
        <>
            <Header />
            <div className="p-4 md:p-6 lg:p-8 max-w-[1000px] mx-auto w-full space-y-6">
                <div>
                    <h2 className="text-2xl font-bold text-text-main-light dark:text-text-main-dark">
                        Weather Calendar
                    </h2>
                    <p className="text-text-secondary-light dark:text-text-secondary-dark mt-1">
                        Overview of weather trends this month
                    </p>
                </div>

                <div className="bg-surface-light dark:bg-surface-dark rounded-3xl border border-border-light dark:border-border-dark p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-text-main-light dark:text-text-main-dark">
                            {currentMonth}
                        </h3>
                        <div className="flex gap-2">
                            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700">
                                <span className="material-symbols-outlined text-sm text-text-main-light dark:text-text-main-dark">
                                    chevron_left
                                </span>
                            </button>
                            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700">
                                <span className="material-symbols-outlined text-sm text-text-main-light dark:text-text-main-dark">
                                    chevron_right
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Day Headers */}
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {days.map((day) => (
                            <div
                                key={day}
                                className="text-center text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark py-2"
                            >
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-1">
                        {calendarDays.map((day, index) => (
                            <div
                                key={index}
                                className={`
                  aspect-square rounded-xl flex flex-col items-center justify-center gap-0.5 text-sm
                  ${day === null ? '' : 'hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors'}
                  ${day === today.getDate() ? 'bg-primary/10 border border-primary' : ''}
                `}
                            >
                                {day !== null && (
                                    <>
                                        <span
                                            className={`font-medium ${day === today.getDate()
                                                    ? 'text-primary'
                                                    : 'text-text-main-light dark:text-text-main-dark'
                                                }`}
                                        >
                                            {day}
                                        </span>
                                        <span className="material-symbols-outlined text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                            {weatherIcons[(day - 1) % weatherIcons.length]}
                                        </span>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Weather Legend */}
                <div className="bg-surface-light dark:bg-surface-dark rounded-3xl border border-border-light dark:border-border-dark p-6">
                    <h3 className="font-bold text-lg mb-4 text-text-main-light dark:text-text-main-dark">
                        Legend
                    </h3>
                    <div className="flex flex-wrap gap-4">
                        {[
                            { icon: 'sunny', label: 'Sunny', color: 'text-yellow-500' },
                            { icon: 'partly_cloudy_day', label: 'Partly Cloudy', color: 'text-yellow-400' },
                            { icon: 'cloud', label: 'Cloudy', color: 'text-slate-400' },
                            { icon: 'rainy', label: 'Rainy', color: 'text-blue-400' },
                            { icon: 'thunderstorm', label: 'Storm', color: 'text-blue-500' },
                        ].map((item) => (
                            <div
                                key={item.icon}
                                className="flex items-center gap-2 text-sm text-text-secondary-light dark:text-text-secondary-dark"
                            >
                                <span className={`material-symbols-outlined ${item.color}`}>
                                    {item.icon}
                                </span>
                                <span>{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
