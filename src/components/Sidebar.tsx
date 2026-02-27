'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const navItems = [
    { name: 'Dashboard', icon: 'dashboard', href: '/' },
    { name: 'Map', icon: 'map', href: '/map' },
    { name: 'Saved Locations', icon: 'favorite', href: '/saved' },
    { name: 'Calendar', icon: 'calendar_today', href: '/calendar' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <>
            {/* Mobile menu button */}
            <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden absolute top-3 left-3 z-50 p-2 text-text-main-light dark:text-text-main-dark hover:text-primary transition-colors"
                aria-label="Toggle menu"
            >
                <span className="material-symbols-outlined">
                    {mobileOpen ? 'close' : 'menu'}
                </span>
            </button>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/50 z-30"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
          w-64 bg-surface-light dark:bg-surface-dark border-r border-border-light dark:border-border-dark
          flex flex-col h-screen z-40
          transition-transform duration-300
          ${mobileOpen ? 'translate-x-0 fixed inset-y-0 left-0' : '-translate-x-full fixed inset-y-0 left-0 md:translate-x-0 md:sticky md:top-0'}
        `}
            >
                <div className="p-6 pt-16 md:pt-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white shrink-0">
                        <span className="material-symbols-outlined">cloud</span>
                    </div>
                    <div className="min-w-0">
                        <h1 className="font-bold text-lg leading-tight text-text-main-light dark:text-text-main-dark truncate">
                            WeatherApp
                        </h1>
                        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark truncate">
                            Basic Plan
                        </p>
                    </div>
                </div>

                <nav className="flex-1 px-4 py-4 flex flex-col gap-2">
                    {navItems.map((item) => {
                        const isActive =
                            item.href === '/'
                                ? pathname === '/'
                                : pathname.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                  ${isActive
                                        ? 'bg-primary/10 text-primary dark:text-white dark:bg-primary shadow-sm'
                                        : 'text-text-secondary-light dark:text-text-secondary-dark hover:bg-slate-100 dark:hover:bg-slate-800'
                                    }
                `}
                            >
                                <span className="material-symbols-outlined">{item.icon}</span>
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}
