import { useState, useCallback } from 'react';
import { Cloud, Settings, X, Check } from 'lucide-react';
import SearchBar from './components/SearchBar';
import Sidebar from './components/Sidebar';
import CurrentWeather from './components/CurrentWeather';
import ForecastChart from './components/ForecastChart';
import ForecastCards from './components/ForecastCards';
import WeatherStats from './components/WeatherStats';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import { useWeather } from './hooks/useWeather';
import { saveLocation, updatePreferences } from './services/api';

const App = () => {
    const { current, forecast, loading, error, lastCity, loadWeather, retry } = useWeather();
    const [savedCities, setSavedCities] = useState(new Set());
    const [toast, setToast] = useState(null);
    const [showSettings, setShowSettings] = useState(false);
    const [prefs, setPrefs] = useState({ temperatureUnit: 'celsius', theme: 'dark' });

    const showToast = useCallback((message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }, []);

    const handleSearch = useCallback((city) => {
        loadWeather(city);
    }, [loadWeather]);

    const handleSaveLocation = useCallback(async (payload) => {
        try {
            await saveLocation(payload);
            setSavedCities((prev) => new Set([...prev, payload.city.toLowerCase()]));
            window.dispatchEvent(new Event('weather:location-saved'));
            showToast(`${payload.city} saved to your locations!`);
        } catch (err) {
            const msg = err.friendlyMessage || err.message || '';
            if (msg.toLowerCase().includes('already')) {
                showToast('Location already saved.', 'info');
            } else {
                showToast('Failed to save location.', 'error');
            }
        }
    }, [showToast]);

    const handlePrefChange = async (key, value) => {
        const next = { ...prefs, [key]: value };
        setPrefs(next);
        try {
            await updatePreferences(next);
        } catch {
            // Fail silently — preferences are cosmetic
        }
    };

    const isSaved = current
        ? savedCities.has(current.city.toLowerCase())
        : false;

    return (
        <div className="min-h-screen font-sans">
            {/* ── Header ─────────────────────────────── */}
            <header className="sticky top-0 z-40 border-b border-white/10 backdrop-blur-xl bg-slate-950/80">
                <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">
                    {/* Logo */}
                    <div className="flex items-center gap-2.5 shrink-0">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                            <Cloud size={18} className="text-white" />
                        </div>
                        <div className="hidden sm:block">
                            <h1 className="text-white font-bold text-base leading-tight">WeatherScope</h1>
                            <p className="text-slate-500 text-xs">Live Dashboard</p>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="flex-1 flex justify-center">
                        <SearchBar onSearch={handleSearch} loading={loading} />
                    </div>

                    {/* Settings */}
                    <button
                        id="settings-btn"
                        onClick={() => setShowSettings((v) => !v)}
                        className="shrink-0 w-9 h-9 rounded-xl glass-card flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                        aria-label="Open settings"
                    >
                        <Settings size={16} />
                    </button>
                </div>
            </header>

            {/* ── Settings Panel ──────────────────────── */}
            {showSettings && (
                <div className="fixed inset-0 z-50 flex items-start justify-end p-4 pt-16">
                    <div
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={() => setShowSettings(false)}
                    />
                    <div className="relative glass-card-strong p-6 w-80 shadow-2xl shadow-black/60 animate-slide-in-left">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-white font-semibold">Preferences</h2>
                            <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="text-slate-400 text-xs uppercase tracking-wide font-medium block mb-2">
                                    Temperature Unit
                                </label>
                                <div className="flex gap-2">
                                    {['celsius', 'fahrenheit'].map((unit) => (
                                        <button
                                            key={unit}
                                            id={`unit-${unit}-btn`}
                                            onClick={() => handlePrefChange('temperatureUnit', unit)}
                                            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${prefs.temperatureUnit === unit
                                                    ? 'bg-blue-600 text-white'
                                                    : 'glass-card text-slate-400 hover:text-white'
                                                }`}
                                        >
                                            {unit === 'celsius' ? '°C Celsius' : '°F Fahrenheit'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-slate-400 text-xs uppercase tracking-wide font-medium block mb-2">
                                    Theme
                                </label>
                                <div className="flex gap-2">
                                    {['dark', 'light', 'auto'].map((t) => (
                                        <button
                                            key={t}
                                            id={`theme-${t}-btn`}
                                            onClick={() => handlePrefChange('theme', t)}
                                            className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${prefs.theme === t
                                                    ? 'bg-blue-600 text-white'
                                                    : 'glass-card text-slate-400 hover:text-white'
                                                }`}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4 border-t border-white/10">
                                <p className="text-slate-600 text-xs">
                                    Preferences synced to backend &amp; persist across sessions.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Main Layout ─────────────────────────── */}
            <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
                {/* Welcome screen */}
                {!current && !loading && !error && (
                    <div className="flex flex-col items-center justify-center py-24 gap-6 text-center animate-fade-in">
                        <div className="text-8xl animate-pulse-slow">🌤️</div>
                        <div>
                            <h2 className="text-3xl font-bold text-white mb-3">
                                Real-Time <span className="gradient-text">Weather Intelligence</span>
                            </h2>
                            <p className="text-slate-400 max-w-md mx-auto leading-relaxed">
                                Search any city to view live conditions, 24-hour forecasts,
                                5-day outlooks, and detailed atmospheric data — all served
                                securely through our backend.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2 justify-center mt-2">
                            {['London', 'New York', 'Tokyo', 'Sydney', 'Dubai'].map((c) => (
                                <button
                                    key={c}
                                    onClick={() => handleSearch(c)}
                                    className="btn-ghost text-sm"
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Main dashboard grid */}
                {(current || loading || error) && (
                    <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
                        {/* Sidebar */}
                        <div className="lg:row-span-4">
                            <Sidebar onSelectCity={handleSearch} currentCity={lastCity} />
                        </div>

                        {/* Content area */}
                        <div className="flex flex-col gap-5">
                            {loading && <LoadingSpinner />}

                            {error && !loading && (
                                <ErrorMessage message={error} onRetry={retry} city={lastCity} />
                            )}

                            {!loading && !error && current && (
                                <>
                                    <CurrentWeather
                                        data={current}
                                        onSave={handleSaveLocation}
                                        isSaved={isSaved}
                                    />
                                    <WeatherStats data={current} />
                                    {forecast?.hourly && <ForecastChart hourly={forecast.hourly} />}
                                    {forecast?.daily && <ForecastCards daily={forecast.daily} />}
                                </>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {/* ── Toast Notifications ──────────────────── */}
            {toast && (
                <div
                    className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl animate-slide-up
            ${toast.type === 'error'
                            ? 'bg-red-900/80 border border-red-500/40 text-red-200'
                            : toast.type === 'info'
                                ? 'bg-slate-800/90 border border-white/15 text-slate-200'
                                : 'bg-green-900/80 border border-green-500/40 text-green-200'
                        } backdrop-blur-md`}
                >
                    {toast.type !== 'error' && <Check size={16} className="text-green-400 shrink-0" />}
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}

            {/* ── Footer ──────────────────────────────── */}
            <footer className="text-center py-8 text-slate-700 text-xs border-t border-white/5 mt-8">
                <p>WeatherScope · Powered by OpenWeatherMap · Secure backend proxy</p>
            </footer>
        </div>
    );
};

export default App;
