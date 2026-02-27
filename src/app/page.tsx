import Header from '@/components/Header';
import WeatherHero from '@/components/dashboard/WeatherHero';
import WeatherWidgets from '@/components/dashboard/WeatherWidgets';
import HourlyForecast from '@/components/dashboard/HourlyForecast';
import DailyForecast from '@/components/dashboard/DailyForecast';
import { getWeatherByCity, getWeatherByCoords } from '@/lib/weather';
import { getDemoWeatherData } from '@/lib/demo-data';

interface PageProps {
  searchParams: Promise<{ city?: string; lat?: string; lon?: string }>;
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const city = params.city || 'Jakarta';
  const lat = params.lat ? parseFloat(params.lat) : undefined;
  const lon = params.lon ? parseFloat(params.lon) : undefined;

  let weatherData;
  let isDemo = false;

  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  const hasApiKey = apiKey && apiKey !== 'YOUR_API_KEY_HERE' && apiKey.length > 5;

  if (hasApiKey) {
    if (lat !== undefined && lon !== undefined) {
      weatherData = await getWeatherByCoords(lat, lon);
    } else {
      weatherData = await getWeatherByCity(city);
    }
  }

  // Fallback to demo data
  if (!weatherData) {
    weatherData = getDemoWeatherData(city);
    isDemo = true;
  }

  const { current, hourly, daily, airQuality, uvIndex } = weatherData;

  return (
    <>
      <Header city={current.city} country={current.country} />
      <div className="p-3 sm:p-4 md:p-6 lg:p-8 space-y-4 sm:space-y-6 md:space-y-8 max-w-[1400px] mx-auto w-full">
        {/* Demo Mode Banner */}
        {isDemo && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl sm:rounded-2xl p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
            <span className="material-symbols-outlined text-amber-500">info</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                Demo Mode — Showing sample data
              </p>
              <p className="text-xs text-amber-600/70 dark:text-amber-400/70">
                Set your <code className="bg-amber-500/10 px-1 rounded">OPENWEATHERMAP_API_KEY</code> in <code className="bg-amber-500/10 px-1 rounded">.env</code> for live weather data
              </p>
            </div>
          </div>
        )}

        {/* Hero Section */}
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          <WeatherHero weather={current} />
          <WeatherWidgets
            weather={current}
            airQuality={airQuality}
            uvIndex={uvIndex}
          />
        </div>

        {/* Forecast Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          <HourlyForecast hourly={hourly} timezone={current.timezone} />
          <DailyForecast daily={daily} />
        </div>

        {/* Additional Info Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {/* Sunrise & Sunset */}
          <div className="bg-surface-light dark:bg-surface-dark p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-border-light dark:border-border-dark animate-fade-in">
            <h3 className="font-bold text-lg mb-4 text-text-main-light dark:text-text-main-dark">
              Sunrise & Sunset
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-orange-400 text-3xl">
                    wb_twilight
                  </span>
                  <div>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                      Sunrise
                    </p>
                    <p className="text-lg font-bold text-text-main-light dark:text-text-main-dark">
                      {new Date(
                        (current.sunrise + current.timezone) * 1000
                      ).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZone: 'UTC',
                      })}
                    </p>
                  </div>
                </div>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-orange-400 via-yellow-300 to-orange-400 h-full rounded-full"
                  style={{
                    width: `${Math.min(100, Math.max(0, ((Date.now() / 1000 - current.sunrise) / (current.sunset - current.sunrise)) * 100))}%`,
                  }}
                ></div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-indigo-400 text-3xl">
                    wb_twilight
                  </span>
                  <div>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                      Sunset
                    </p>
                    <p className="text-lg font-bold text-text-main-light dark:text-text-main-dark">
                      {new Date(
                        (current.sunset + current.timezone) * 1000
                      ).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZone: 'UTC',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Feels Like Details */}
          <div className="bg-surface-light dark:bg-surface-dark p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-border-light dark:border-border-dark animate-fade-in">
            <h3 className="font-bold text-lg mb-4 text-text-main-light dark:text-text-main-dark">
              Comfort Level
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Feels Like
                </span>
                <span className="font-bold text-lg text-text-main-light dark:text-text-main-dark">
                  {current.feelsLike}°
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Humidity
                </span>
                <span className="font-bold text-text-main-light dark:text-text-main-dark">
                  {current.humidity}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Pressure
                </span>
                <span className="font-bold text-text-main-light dark:text-text-main-dark">
                  {current.pressure} hPa
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Visibility
                </span>
                <span className="font-bold text-text-main-light dark:text-text-main-dark">
                  {(current.visibility / 1000).toFixed(1)} km
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Cloud Cover
                </span>
                <span className="font-bold text-text-main-light dark:text-text-main-dark">
                  {current.clouds}%
                </span>
              </div>
            </div>
          </div>

          {/* Precipitation Chance */}
          <div className="bg-surface-light dark:bg-surface-dark p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-border-light dark:border-border-dark animate-fade-in">
            <h3 className="font-bold text-lg mb-4 text-text-main-light dark:text-text-main-dark">
              Precipitation
            </h3>
            <div className="space-y-3">
              {hourly.slice(0, 5).map((h, i) => (
                <div key={h.dt} className="flex items-center gap-3">
                  <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark w-12">
                    {i === 0
                      ? 'Now'
                      : new Date(h.dt * 1000).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        hour12: true,
                      })}
                  </span>
                  <div className="flex-1 bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.round(h.pop * 100)}%` }}
                    ></div>
                  </div>
                  <span className="text-xs font-medium text-text-main-light dark:text-text-main-dark w-10 text-right">
                    {Math.round(h.pop * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
