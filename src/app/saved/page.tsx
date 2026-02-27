'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';

interface SavedLocation {
    id: number;
    name: string;
    country: string;
    lat: number;
    lon: number;
    createdAt: string;
}

interface GeocodeSuggestion {
    id: number;
    displayName: string;
    fullName: string;
    lat: number;
    lon: number;
    type: string;
    country: string;
    countryCode: string;
}

interface WeatherBrief {
    temp: number;
    tempMax: number;
    tempMin: number;
    description: string;
    main: string;
    icon: string;
    timezone: number;
    isDemo: boolean;
}

// Translate weather conditions to Indonesian
function getWeatherConditionId(main: string, description: string): string {
    const desc = description.toLowerCase();
    if (desc.includes('cerah') || desc.includes('clear')) return 'Cerah';
    if (desc.includes('berawan') || desc.includes('overcast') || desc.includes('cloud')) return 'Berawan';
    if (desc.includes('hujan lebat') || desc.includes('heavy rain')) return 'Hujan Lebat';
    if (desc.includes('hujan ringan') || desc.includes('light rain') || desc.includes('drizzle') || desc.includes('gerimis')) return 'Gerimis';
    if (desc.includes('hujan') || desc.includes('rain')) return 'Hujan';
    if (desc.includes('badai') || desc.includes('thunder')) return 'Badai Petir';
    if (desc.includes('kabut') || desc.includes('fog') || desc.includes('mist') || desc.includes('haze')) return 'Berkabut';
    if (desc.includes('salju') || desc.includes('snow')) return 'Bersalju';

    // Fallback by main
    const mainMap: Record<string, string> = {
        'Clear': 'Cerah',
        'Clouds': 'Berawan',
        'Rain': 'Hujan',
        'Drizzle': 'Gerimis',
        'Thunderstorm': 'Badai Petir',
        'Snow': 'Bersalju',
        'Mist': 'Berkabut',
        'Haze': 'Berkabut',
        'Fog': 'Berkabut',
    };
    return mainMap[main] || description.charAt(0).toUpperCase() + description.slice(1);
}

// Get background gradient/image based on weather
function getWeatherCardBg(main: string): string {
    switch (main) {
        case 'Clear':
            return 'bg-gradient-to-br from-blue-400 via-sky-400 to-blue-500';
        case 'Clouds':
            return 'bg-gradient-to-br from-slate-400 via-slate-500 to-gray-500';
        case 'Rain':
        case 'Drizzle':
            return 'bg-gradient-to-br from-slate-500 via-blue-600 to-slate-600';
        case 'Thunderstorm':
            return 'bg-gradient-to-br from-gray-600 via-slate-700 to-gray-800';
        case 'Snow':
            return 'bg-gradient-to-br from-blue-100 via-slate-200 to-blue-200';
        default:
            return 'bg-gradient-to-br from-blue-400 via-sky-500 to-blue-600';
    }
}

// Format local time from timezone offset
function getLocalTime(timezoneOffset: number): string {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const local = new Date(utc + timezoneOffset * 1000);
    return local.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export default function SavedLocationsPage() {
    const router = useRouter();
    const [locations, setLocations] = useState<SavedLocation[]>([]);
    const [loading, setLoading] = useState(true);
    const [newCity, setNewCity] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [weatherData, setWeatherData] = useState<Record<number, WeatherBrief>>({});

    // Edit mode (iOS-style)
    const [editMode, setEditMode] = useState(false);
    const [expandedDeleteId, setExpandedDeleteId] = useState<number | null>(null);

    // Autocomplete state
    const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const [selectedSuggestion, setSelectedSuggestion] = useState<GeocodeSuggestion | null>(null);
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const debounceRef = useRef<NodeJS.Timeout | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const fetchLocations = useCallback(async () => {
        try {
            const res = await fetch('/api/locations');
            const data = await res.json();
            setLocations(data);
        } catch {
            setError('Failed to load saved locations');
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch weather for each location
    const fetchWeatherForLocations = useCallback(async (locs: SavedLocation[]) => {
        const results: Record<number, WeatherBrief> = {};

        await Promise.all(
            locs.map(async (loc) => {
                try {
                    const res = await fetch(`/api/weather-brief?lat=${loc.lat}&lon=${loc.lon}`);
                    if (res.ok) {
                        results[loc.id] = await res.json();
                    }
                } catch {
                    // silently fail for individual locations
                }
            })
        );

        setWeatherData(results);
    }, []);

    useEffect(() => {
        fetchLocations();
    }, [fetchLocations]);

    useEffect(() => {
        if (locations.length > 0) {
            fetchWeatherForLocations(locations);
        }
    }, [locations, fetchWeatherForLocations]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fetch suggestions from Nominatim
    const fetchSuggestions = async (query: string) => {
        if (query.length < 2) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        setSearchLoading(true);
        try {
            const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
            const data: GeocodeSuggestion[] = await res.json();
            setSuggestions(data);
            setShowSuggestions(data.length > 0);
            setHighlightIndex(-1);
        } catch {
            setSuggestions([]);
        } finally {
            setSearchLoading(false);
        }
    };

    const handleInputChange = (value: string) => {
        setNewCity(value);
        setSelectedSuggestion(null);
        setError('');
        setSuccess('');

        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            fetchSuggestions(value.trim());
        }, 350);
    };

    const handleSelectSuggestion = (suggestion: GeocodeSuggestion) => {
        setSelectedSuggestion(suggestion);
        setNewCity(suggestion.displayName);
        setShowSuggestions(false);
        setSuggestions([]);
        setError('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!showSuggestions || suggestions.length === 0) {
            if (e.key === 'Enter') handleSaveCity();
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (highlightIndex >= 0) handleSelectSuggestion(suggestions[highlightIndex]);
        } else if (e.key === 'Escape') {
            setShowSuggestions(false);
        }
    };

    const handleSaveCity = async () => {
        if (!selectedSuggestion && !newCity.trim()) return;
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            let cityName: string;
            let country: string;
            let lat: number;
            let lon: number;

            if (selectedSuggestion) {
                cityName = selectedSuggestion.displayName;
                country = selectedSuggestion.countryCode || selectedSuggestion.country;
                lat = selectedSuggestion.lat;
                lon = selectedSuggestion.lon;
            } else {
                const searchRes = await fetch(`/api/search?q=${encodeURIComponent(newCity.trim())}`);
                const searchData = await searchRes.json();

                if (searchData.length === 0) {
                    setError(`Location "${newCity}" not found`);
                    setSaving(false);
                    return;
                }

                const city = searchData[0];
                cityName = city.name;
                country = city.country;
                lat = city.lat;
                lon = city.lon;
            }

            const res = await fetch('/api/locations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: cityName, country, lat, lon }),
            });

            if (res.status === 409) {
                setError(`"${cityName}" is already saved`);
            } else if (res.ok) {
                setSuccess(`"${cityName}" saved successfully!`);
                setNewCity('');
                setSelectedSuggestion(null);
                fetchLocations();
            } else {
                setError('Failed to save location');
            }
        } catch {
            setError('An error occurred');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number, name: string) => {
        try {
            await fetch(`/api/locations?id=${id}`, { method: 'DELETE' });
            setExpandedDeleteId(null);
            fetchLocations();
            setSuccess(`"${name}" removed`);
        } catch {
            setError('Failed to delete location');
        }
    };

    const handleMinusClick = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        setExpandedDeleteId(expandedDeleteId === id ? null : id);
    };

    const toggleEditMode = () => {
        setEditMode(!editMode);
        setExpandedDeleteId(null);
    };

    const handleCardClick = (loc: SavedLocation) => {
        if (editMode) return; // Don't navigate in edit mode
        router.push(`/?lat=${loc.lat}&lon=${loc.lon}`);
    };

    // Highlight matched text
    const highlightMatch = (text: string, query: string) => {
        if (!query.trim()) return text;
        const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        const parts = text.split(regex);
        return parts.map((part, i) =>
            regex.test(part) ? (
                <span key={i} className="text-primary font-semibold">{part}</span>
            ) : (
                <span key={i}>{part}</span>
            )
        );
    };

    return (
        <>
            <Header />
            <div className="p-3 sm:p-4 md:p-6 lg:p-8 max-w-[1000px] mx-auto w-full space-y-6">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-text-main-light dark:text-text-main-dark">
                        Saved Locations
                    </h2>
                    <p className="text-sm sm:text-base text-text-secondary-light dark:text-text-secondary-dark mt-1">
                        Quick access to your favorite locations
                    </p>
                </div>

                {/* Add New Location */}
                <div className="bg-surface-light dark:bg-surface-dark rounded-2xl md:rounded-3xl border border-border-light dark:border-border-dark p-4 sm:p-6">
                    <h3 className="font-bold text-base sm:text-lg mb-4 text-text-main-light dark:text-text-main-dark">
                        Add New Location
                    </h3>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1" ref={dropdownRef}>
                            <div className="relative flex items-center bg-background-light dark:bg-background-dark rounded-xl border border-transparent focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
                                <span className="material-symbols-outlined absolute left-3 text-text-secondary-light dark:text-text-secondary-dark text-[20px]">
                                    add_location
                                </span>
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={newCity}
                                    onChange={(e) => handleInputChange(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                                    placeholder="Search location..."
                                    className="w-full bg-transparent pl-10 pr-10 py-3 text-sm md:text-base text-text-main-light dark:text-text-main-dark placeholder-text-secondary-light dark:placeholder-text-secondary-dark outline-none"
                                />
                                {searchLoading ? (
                                    <div className="absolute right-3">
                                        <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                    </div>
                                ) : newCity.length > 0 ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setNewCity('');
                                            setSuggestions([]);
                                            setShowSuggestions(false);
                                            setSelectedSuggestion(null);
                                            inputRef.current?.focus();
                                        }}
                                        className="absolute right-3 text-text-secondary-light dark:text-text-secondary-dark hover:text-text-main-light dark:hover:text-text-main-dark transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">close</span>
                                    </button>
                                ) : null}
                            </div>

                            {/* Suggestions Dropdown */}
                            {showSuggestions && suggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl shadow-xl z-50 max-h-[300px] overflow-y-auto animate-fade-in">
                                    {suggestions.map((suggestion, index) => (
                                        <button
                                            key={suggestion.id}
                                            type="button"
                                            onClick={() => handleSelectSuggestion(suggestion)}
                                            className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors border-b border-border-light/50 dark:border-border-dark/50 last:border-b-0
                                                ${index === highlightIndex ? 'bg-primary/10 dark:bg-primary/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                                        >
                                            <span className="material-symbols-outlined text-primary text-[20px] mt-0.5 shrink-0">location_on</span>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-medium text-text-main-light dark:text-text-main-dark truncate">
                                                    {highlightMatch(suggestion.displayName, newCity)}
                                                </p>
                                                <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark truncate mt-0.5">
                                                    {suggestion.fullName}
                                                </p>
                                            </div>
                                            {suggestion.countryCode && (
                                                <span className="text-[10px] font-bold text-text-secondary-light dark:text-text-secondary-dark bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded mt-0.5 shrink-0">
                                                    {suggestion.countryCode}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleSaveCity}
                            disabled={saving || !newCity.trim()}
                            className="bg-primary text-white px-5 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
                        >
                            <span className="material-symbols-outlined text-sm">add</span>
                            {saving ? 'Saving...' : 'Save'}
                        </button>
                        {locations.length > 0 && (
                            <button
                                onClick={toggleEditMode}
                                className={`px-5 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 shrink-0 ${editMode
                                    ? 'bg-green-500 text-white hover:bg-green-600'
                                    : 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/30'
                                    }`}
                            >
                                <span className="material-symbols-outlined text-sm">{editMode ? 'check' : 'remove'}</span>
                                {editMode ? 'Done' : 'Pilih'}
                            </button>
                        )}
                    </div>

                    {error && (
                        <div className="mt-3 text-red-500 text-sm flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">error</span>
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="mt-3 text-green-500 text-sm flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">check_circle</span>
                            {success}
                        </div>
                    )}
                </div>

                {/* Saved Locations List — Weather Cards */}
                <div className="space-y-4">
                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="rounded-2xl h-[120px] bg-slate-300/30 dark:bg-slate-700/30 animate-pulse"
                                ></div>
                            ))}
                        </div>
                    ) : locations.length === 0 ? (
                        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl md:rounded-3xl border border-border-light dark:border-border-dark p-8 sm:p-12 text-center">
                            <span className="material-symbols-outlined text-4xl sm:text-5xl text-text-secondary-light dark:text-text-secondary-dark mb-4 block">
                                favorite_border
                            </span>
                            <h3 className="text-lg font-bold mb-2 text-text-main-light dark:text-text-main-dark">
                                No saved locations yet
                            </h3>
                            <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm sm:text-base">
                                Search and add locations above to quickly access their weather
                            </p>
                        </div>
                    ) : (
                        locations.map((loc) => {
                            const weather = weatherData[loc.id];
                            const conditionText = weather
                                ? getWeatherConditionId(weather.main, weather.description)
                                : '...';
                            const cardBg = weather ? getWeatherCardBg(weather.main) : 'bg-gradient-to-br from-slate-400 to-slate-500';
                            const localTime = weather ? getLocalTime(weather.timezone) : '--:--';

                            const isExpanded = expandedDeleteId === loc.id;

                            return (
                                <div key={loc.id} className="flex items-center gap-0 animate-fade-in">
                                    {/* Minus button — visible only in edit mode */}
                                    <div className={`shrink-0 transition-all duration-300 overflow-hidden ${editMode ? 'w-10 opacity-100' : 'w-0 opacity-0'}`}>
                                        <button
                                            onClick={(e) => handleMinusClick(e, loc.id)}
                                            className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white shadow-md hover:bg-red-600 transition-colors"
                                        >
                                            <span className="material-symbols-outlined text-[18px] font-bold">remove</span>
                                        </button>
                                    </div>

                                    {/* Card + Delete container */}
                                    <div className="flex-1 min-w-0 flex overflow-hidden rounded-2xl">
                                        {/* Weather Card */}
                                        <div
                                            onClick={() => handleCardClick(loc)}
                                            className={`${cardBg} relative flex-1 min-w-0 p-4 sm:p-5 text-white transition-all duration-300 overflow-hidden shadow-lg ${editMode ? 'cursor-default' : 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]'} ${isExpanded ? 'rounded-l-2xl' : 'rounded-2xl'}`}
                                        >
                                            {/* ===== Animated Weather Effects ===== */}
                                            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">

                                                {/* === CLEAR / SUNNY === */}
                                                {weather?.main === 'Clear' && (
                                                    <>
                                                        <div className="absolute -top-6 -right-6 w-28 h-28 bg-yellow-300/40 rounded-full blur-2xl animate-sun-glow"></div>
                                                        <div className="absolute -top-4 -right-4 w-20 h-20 animate-sun-rotate">
                                                            {[...Array(6)].map((_, i) => (
                                                                <div
                                                                    key={i}
                                                                    className="absolute top-1/2 left-1/2 w-[2px] h-8 bg-yellow-200/30 origin-bottom"
                                                                    style={{ transform: `translate(-50%, -100%) rotate(${i * 60}deg)` }}
                                                                />
                                                            ))}
                                                        </div>
                                                        <div className="absolute top-3 animate-cloud-2 opacity-30">
                                                            <svg width="80" height="35" viewBox="0 0 80 35" fill="white">
                                                                <ellipse cx="40" cy="22" rx="30" ry="12" />
                                                                <ellipse cx="28" cy="16" rx="18" ry="12" />
                                                                <ellipse cx="52" cy="14" rx="20" ry="14" />
                                                            </svg>
                                                        </div>
                                                    </>
                                                )}

                                                {/* === CLOUDY === */}
                                                {weather?.main === 'Clouds' && (
                                                    <>
                                                        <div className="absolute top-1 animate-cloud-1 opacity-25">
                                                            <svg width="100" height="45" viewBox="0 0 100 45" fill="white">
                                                                <ellipse cx="50" cy="28" rx="40" ry="15" />
                                                                <ellipse cx="35" cy="18" rx="22" ry="15" />
                                                                <ellipse cx="65" cy="16" rx="25" ry="17" />
                                                            </svg>
                                                        </div>
                                                        <div className="absolute top-8 animate-cloud-2 opacity-20">
                                                            <svg width="70" height="32" viewBox="0 0 70 32" fill="white">
                                                                <ellipse cx="35" cy="20" rx="28" ry="11" />
                                                                <ellipse cx="24" cy="14" rx="16" ry="11" />
                                                                <ellipse cx="48" cy="12" rx="18" ry="13" />
                                                            </svg>
                                                        </div>
                                                        <div className="absolute bottom-2 animate-cloud-3 opacity-15">
                                                            <svg width="60" height="28" viewBox="0 0 60 28" fill="white">
                                                                <ellipse cx="30" cy="17" rx="24" ry="10" />
                                                                <ellipse cx="20" cy="12" rx="14" ry="10" />
                                                                <ellipse cx="42" cy="10" rx="16" ry="12" />
                                                            </svg>
                                                        </div>
                                                    </>
                                                )}

                                                {/* === RAIN / DRIZZLE === */}
                                                {(weather?.main === 'Rain' || weather?.main === 'Drizzle') && (
                                                    <>
                                                        <div className="absolute top-0 animate-cloud-1 opacity-30">
                                                            <svg width="100" height="40" viewBox="0 0 100 40" fill="rgba(200,200,210,0.6)">
                                                                <ellipse cx="50" cy="25" rx="40" ry="14" />
                                                                <ellipse cx="35" cy="16" rx="22" ry="14" />
                                                                <ellipse cx="65" cy="14" rx="25" ry="16" />
                                                            </svg>
                                                        </div>
                                                        <div className="absolute top-4 animate-cloud-2 opacity-25">
                                                            <svg width="80" height="35" viewBox="0 0 80 35" fill="rgba(180,190,200,0.5)">
                                                                <ellipse cx="40" cy="22" rx="32" ry="12" />
                                                                <ellipse cx="28" cy="14" rx="18" ry="12" />
                                                                <ellipse cx="55" cy="12" rx="20" ry="14" />
                                                            </svg>
                                                        </div>
                                                        {[...Array(12)].map((_, i) => (
                                                            <div
                                                                key={i}
                                                                className="absolute w-[1.5px] h-3 bg-blue-200/40 rounded-full animate-rain"
                                                                style={{
                                                                    left: `${8 + i * 8}%`,
                                                                    top: `${-5 + (i % 3) * 8}px`,
                                                                    animationDelay: `${i * 0.12}s`,
                                                                    animationDuration: `${0.6 + (i % 3) * 0.2}s`,
                                                                }}
                                                            />
                                                        ))}
                                                    </>
                                                )}

                                                {/* === SNOW === */}
                                                {weather?.main === 'Snow' && (
                                                    <>
                                                        <div className="absolute top-0 animate-cloud-2 opacity-20">
                                                            <svg width="90" height="38" viewBox="0 0 90 38" fill="rgba(220,225,235,0.7)">
                                                                <ellipse cx="45" cy="24" rx="36" ry="13" />
                                                                <ellipse cx="30" cy="16" rx="20" ry="13" />
                                                                <ellipse cx="60" cy="14" rx="22" ry="15" />
                                                            </svg>
                                                        </div>
                                                        {[...Array(10)].map((_, i) => (
                                                            <div
                                                                key={i}
                                                                className="absolute w-2 h-2 bg-white/50 rounded-full animate-snow"
                                                                style={{
                                                                    left: `${5 + i * 10}%`,
                                                                    top: `${-10}px`,
                                                                    animationDelay: `${i * 0.35}s`,
                                                                    animationDuration: `${2.5 + (i % 3) * 0.8}s`,
                                                                }}
                                                            />
                                                        ))}
                                                    </>
                                                )}

                                                {/* === THUNDERSTORM === */}
                                                {weather?.main === 'Thunderstorm' && (
                                                    <>
                                                        <div className="absolute top-0 animate-cloud-1 opacity-35">
                                                            <svg width="110" height="44" viewBox="0 0 110 44" fill="rgba(100,110,130,0.6)">
                                                                <ellipse cx="55" cy="28" rx="45" ry="15" />
                                                                <ellipse cx="38" cy="18" rx="24" ry="16" />
                                                                <ellipse cx="72" cy="16" rx="28" ry="18" />
                                                            </svg>
                                                        </div>
                                                        <div className="absolute top-6 animate-cloud-3 opacity-30">
                                                            <svg width="80" height="35" viewBox="0 0 80 35" fill="rgba(80,90,110,0.5)">
                                                                <ellipse cx="40" cy="22" rx="32" ry="12" />
                                                                <ellipse cx="28" cy="14" rx="18" ry="12" />
                                                                <ellipse cx="55" cy="12" rx="20" ry="14" />
                                                            </svg>
                                                        </div>
                                                        <div className="absolute inset-0 bg-yellow-100/0 animate-lightning rounded-2xl"></div>
                                                        <svg className="absolute top-2 left-[30%] w-6 h-14 animate-lightning" style={{ animationDelay: '1s' }} viewBox="0 0 24 56" fill="none">
                                                            <path d="M14 2L4 24h8L6 54l16-30h-9L14 2z" fill="rgba(255,255,180,0.7)" />
                                                        </svg>
                                                        <svg className="absolute top-4 left-[65%] w-4 h-10 animate-lightning" style={{ animationDelay: '2.5s' }} viewBox="0 0 24 56" fill="none">
                                                            <path d="M14 2L4 24h8L6 54l16-30h-9L14 2z" fill="rgba(255,255,200,0.5)" />
                                                        </svg>
                                                        {[...Array(8)].map((_, i) => (
                                                            <div
                                                                key={i}
                                                                className="absolute w-[1.5px] h-3 bg-blue-300/30 rounded-full animate-rain"
                                                                style={{
                                                                    left: `${10 + i * 11}%`,
                                                                    top: `${-5 + (i % 2) * 10}px`,
                                                                    animationDelay: `${i * 0.15}s`,
                                                                    animationDuration: `${0.5 + (i % 2) * 0.15}s`,
                                                                }}
                                                            />
                                                        ))}
                                                    </>
                                                )}

                                                {/* === MIST / HAZE / FOG === */}
                                                {(weather?.main === 'Mist' || weather?.main === 'Haze' || weather?.main === 'Fog') && (
                                                    <>
                                                        <div className="absolute top-3 animate-cloud-1 opacity-20">
                                                            <div className="w-[200px] h-4 bg-white/30 rounded-full blur-md"></div>
                                                        </div>
                                                        <div className="absolute top-10 animate-cloud-2 opacity-15">
                                                            <div className="w-[150px] h-3 bg-white/25 rounded-full blur-lg"></div>
                                                        </div>
                                                        <div className="absolute bottom-4 animate-cloud-3 opacity-15">
                                                            <div className="w-[180px] h-4 bg-white/20 rounded-full blur-xl"></div>
                                                        </div>
                                                    </>
                                                )}
                                            </div>

                                            {/* Card content */}
                                            <div className="relative z-[1] flex items-start justify-between gap-3">
                                                <div className="min-w-0 flex-1">
                                                    <h4 className="font-bold text-base sm:text-lg truncate leading-tight">
                                                        {loc.name}
                                                    </h4>
                                                    <p className="text-white/70 text-xs sm:text-sm mt-0.5">
                                                        {localTime} · {loc.country}
                                                    </p>
                                                    <p className="text-white/90 text-sm sm:text-base mt-3 font-medium">
                                                        {conditionText}
                                                    </p>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <div className="text-4xl sm:text-5xl font-extralight tracking-tight">
                                                        {weather ? `${weather.temp}°` : '--°'}
                                                    </div>
                                                    <div className="text-xs sm:text-sm text-white/70 mt-1">
                                                        {weather ? `T:${weather.tempMax}°  R:${weather.tempMin}°` : 'T:--°  R:--°'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Trash/Delete button — slides in from right */}
                                        <div className={`shrink-0 transition-all duration-300 overflow-hidden ${isExpanded ? 'w-16' : 'w-0'}`}>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDelete(loc.id, loc.name);
                                                }}
                                                className="w-16 h-full min-h-[100px] bg-red-500 hover:bg-red-600 flex items-center justify-center text-white transition-colors rounded-r-2xl"
                                                title="Delete"
                                            >
                                                <span className="material-symbols-outlined text-[24px]">delete</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </>
    );
}
