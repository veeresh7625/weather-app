import { useEffect, useState } from 'react';
import { MapPin, Trash2, Star, RefreshCw } from 'lucide-react';
import { fetchSavedLocations, deleteLocation } from '../services/api';

const Sidebar = ({ onSelectCity, currentCity }) => {
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const loadLocations = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchSavedLocations();
            setLocations(data || []);
        } catch (err) {
            setError(err.friendlyMessage || 'Failed to load saved locations.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLocations();
    }, []);

    // Expose refresh to parent via event (simple approach without Context)
    useEffect(() => {
        const handler = () => loadLocations();
        window.addEventListener('weather:location-saved', handler);
        return () => window.removeEventListener('weather:location-saved', handler);
    }, []);

    const handleDelete = async (e, id, city) => {
        e.stopPropagation();
        setDeleting(id);
        try {
            await deleteLocation(id);
            setLocations((prev) => prev.filter((l) => l._id !== id));
        } catch (err) {
            console.error('Delete failed:', err);
        } finally {
            setDeleting(null);
        }
    };

    const QUICK_CITIES = ['London', 'New York', 'Tokyo', 'Paris', 'Sydney', 'Dubai'];

    return (
        <aside className="flex flex-col gap-4 h-full">
            {/* Saved Locations */}
            <div className="glass-card p-4 flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-white font-semibold text-sm flex items-center gap-2">
                        <Star size={14} className="text-yellow-400" />
                        Saved Locations
                    </h2>
                    <button
                        onClick={loadLocations}
                        className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-slate-500 hover:text-slate-300"
                        title="Refresh"
                        aria-label="Refresh saved locations"
                    >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>

                {loading && (
                    <div className="flex-1 flex items-center justify-center py-6">
                        <div className="w-5 h-5 border-2 border-blue-500/40 border-t-blue-500 rounded-full animate-spin" />
                    </div>
                )}

                {error && !loading && (
                    <p className="text-red-400/80 text-xs text-center py-4">{error}</p>
                )}

                {!loading && !error && locations.length === 0 && (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-6 gap-2">
                        <MapPin size={24} className="text-slate-600" />
                        <p className="text-slate-500 text-xs">No saved locations yet.</p>
                        <p className="text-slate-600 text-xs">Search a city and click "+ Save"</p>
                    </div>
                )}

                {!loading && locations.length > 0 && (
                    <div className="space-y-1 overflow-y-auto flex-1 -mx-1 px-1">
                        {locations.map((loc) => {
                            const isActive = loc.city.toLowerCase() === currentCity?.toLowerCase();
                            return (
                                <button
                                    key={loc._id}
                                    onClick={() => onSelectCity(loc.city)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all duration-200 group ${isActive
                                            ? 'bg-blue-600/20 border border-blue-500/40 text-white'
                                            : 'hover:bg-white/8 border border-transparent text-slate-300 hover:text-white'
                                        }`}
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <MapPin size={13} className={isActive ? 'text-blue-400' : 'text-slate-500'} />
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium truncate">{loc.city}</p>
                                            {loc.country && (
                                                <p className="text-xs text-slate-500">{loc.country}</p>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        id={`delete-location-${loc._id}`}
                                        onClick={(e) => handleDelete(e, loc._id, loc.city)}
                                        disabled={deleting === loc._id}
                                        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-all duration-150 shrink-0"
                                        aria-label={`Remove ${loc.city}`}
                                    >
                                        {deleting === loc._id ? (
                                            <div className="w-3 h-3 border border-red-400/40 border-t-red-400 rounded-full animate-spin" />
                                        ) : (
                                            <Trash2 size={13} />
                                        )}
                                    </button>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Quick Cities */}
            <div className="glass-card p-4">
                <h3 className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">
                    Quick Access
                </h3>
                <div className="flex flex-wrap gap-2">
                    {QUICK_CITIES.map((city) => (
                        <button
                            key={city}
                            onClick={() => onSelectCity(city)}
                            className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all duration-200 ${city.toLowerCase() === currentCity?.toLowerCase()
                                    ? 'bg-blue-600/20 border-blue-500/50 text-blue-400'
                                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                                }`}
                        >
                            {city}
                        </button>
                    ))}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
