'use client';

import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Weather overlay layer definitions
const WEATHER_LAYERS: Record<string, { label: string; layer: string; icon: string }> = {
    temp_new: { label: 'Temperature', layer: 'temp_new', icon: 'thermostat' },
    precipitation_new: { label: 'Precipitation', layer: 'precipitation_new', icon: 'water_drop' },
    clouds_new: { label: 'Clouds', layer: 'clouds_new', icon: 'cloud' },
    pressure_new: { label: 'Pressure', layer: 'pressure_new', icon: 'speed' },
    wind_new: { label: 'Wind', layer: 'wind_new', icon: 'air' },
};

// Helper component to manage the weather tile layer
function WeatherOverlay({ layer, apiKey }: { layer: string; apiKey: string }) {
    const map = useMap();
    const layerRef = useRef<L.TileLayer | null>(null);

    useEffect(() => {
        if (!apiKey) return;

        // Remove old layer
        if (layerRef.current) {
            map.removeLayer(layerRef.current);
        }

        // Add new weather overlay
        const tileLayer = L.tileLayer(
            `https://tile.openweathermap.org/map/${layer}/{z}/{x}/{y}.png?appid=${apiKey}`,
            {
                opacity: 0.6,
                maxZoom: 19,
            }
        );
        tileLayer.addTo(map);
        layerRef.current = tileLayer;

        return () => {
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
            }
        };
    }, [layer, apiKey, map]);

    return null;
}

// Component to handle geolocation
function LocateControl() {
    const map = useMap();
    const [locating, setLocating] = useState(false);

    const handleLocate = () => {
        if (!navigator.geolocation) return;
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                map.flyTo([pos.coords.latitude, pos.coords.longitude], 12, { duration: 1.5 });
                setLocating(false);
            },
            () => setLocating(false),
            { timeout: 10000 }
        );
    };

    return (
        <button
            onClick={handleLocate}
            disabled={locating}
            className="absolute bottom-4 right-4 z-[1000] bg-white dark:bg-slate-800 p-2.5 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
            title="My location"
        >
            <span className={`material-symbols-outlined text-[22px] text-primary ${locating ? 'animate-pulse' : ''}`}>
                my_location
            </span>
        </button>
    );
}

export default function WeatherMap() {
    const [activeLayer, setActiveLayer] = useState('temp_new');
    const [apiKey, setApiKey] = useState('');

    // Fetch API key from server
    useEffect(() => {
        fetch('/api/map-key')
            .then((res) => res.json())
            .then((data) => setApiKey(data.key))
            .catch(() => { });
    }, []);

    return (
        <div className="relative w-full h-full">
            {/* Layer selector */}
            <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-1.5">
                {Object.entries(WEATHER_LAYERS).map(([key, { label, icon }]) => (
                    <button
                        key={key}
                        onClick={() => setActiveLayer(key)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all shadow-md border backdrop-blur-sm ${activeLayer === key
                                ? 'bg-primary text-white border-primary shadow-primary/30'
                                : 'bg-white/90 dark:bg-slate-800/90 text-text-main-light dark:text-text-main-dark border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700'
                            }`}
                        title={label}
                    >
                        <span className="material-symbols-outlined text-[18px]">{icon}</span>
                        <span className="hidden sm:inline">{label}</span>
                    </button>
                ))}
            </div>

            {/* Map */}
            <MapContainer
                center={[-6.2, 106.8]} // Jakarta default
                zoom={6}
                scrollWheelZoom={true}
                zoomControl={false}
                className="w-full h-full rounded-2xl"
                style={{ background: '#1a1a2e' }}
            >
                {/* Base map — OpenStreetMap with detailed streets/buildings */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    maxZoom={19}
                />

                {/* Weather overlay */}
                {apiKey && <WeatherOverlay layer={activeLayer} apiKey={apiKey} />}

                {/* Zoom controls on right side */}
                <div className="leaflet-top leaflet-left" style={{ top: 16, left: 16 }}>
                    <div className="leaflet-control leaflet-bar" style={{ border: 'none' }}>
                        {/* Leaflet adds default zoom control, we disabled it and use custom below */}
                    </div>
                </div>

                <LocateControl />
            </MapContainer>
        </div>
    );
}
