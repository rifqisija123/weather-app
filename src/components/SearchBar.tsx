'use client';

import { useRouter } from 'next/navigation';
import { useState, FormEvent } from 'react';

interface SearchBarProps {
    defaultCity?: string;
}

export default function SearchBar({ defaultCity }: SearchBarProps) {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [isLocating, setIsLocating] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            router.push(`/?city=${encodeURIComponent(query.trim())}`);
            setQuery('');
        }
    };

    const handleGeolocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }

        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                router.push(
                    `/?lat=${position.coords.latitude}&lon=${position.coords.longitude}`
                );
                setIsLocating(false);
            },
            (error) => {
                console.error('Geolocation error:', error);
                alert('Unable to get your location. Please search manually.');
                setIsLocating(false);
            },
            { timeout: 10000 }
        );
    };

    return (
        <form onSubmit={handleSubmit} className="flex items-center flex-1 w-full max-w-3xl">
            <div className="relative w-full flex items-center bg-background-light dark:bg-background-dark rounded-xl border border-transparent focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
                <span className="material-symbols-outlined absolute left-3 text-text-secondary-light dark:text-text-secondary-dark text-[20px] md:text-[24px]">
                    search
                </span>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Search...`}
                    className="flex-1 min-w-0 bg-transparent pl-10 pr-2 py-2 md:py-2.5 text-sm md:text-base text-text-main-light dark:text-text-main-dark placeholder-text-secondary-light dark:placeholder-text-secondary-dark outline-none"
                    aria-label="Search for cities"
                />

                <div className="w-[1px] h-6 bg-border-light dark:bg-border-dark hidden sm:block"></div>

                <button
                    type="button"
                    onClick={handleGeolocation}
                    disabled={isLocating}
                    className="p-2 md:p-2.5 text-text-secondary-light dark:text-text-secondary-dark hover:text-primary transition-colors disabled:opacity-50 shrink-0 rounded-r-xl"
                    title="Use my location"
                >
                    <span className={`material-symbols-outlined text-[20px] md:text-[24px] ${isLocating ? 'animate-pulse-slow' : ''}`}>
                        my_location
                    </span>
                </button>
            </div>
        </form>
    );
}
