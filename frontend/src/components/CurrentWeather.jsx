const WEATHER_ICONS = {
    Clear: { emoji: '☀️', bg: 'from-amber-500/20 to-orange-500/20', border: 'border-amber-500/30', text: 'text-amber-400' },
    Clouds: { emoji: '☁️', bg: 'from-slate-500/20 to-slate-600/20', border: 'border-slate-500/30', text: 'text-slate-400' },
    Rain: { emoji: '🌧️', bg: 'from-blue-500/20 to-cyan-600/20', border: 'border-blue-500/30', text: 'text-blue-400' },
    Drizzle: { emoji: '🌦️', bg: 'from-blue-400/20 to-cyan-500/20', border: 'border-blue-400/30', text: 'text-blue-300' },
    Thunderstorm: { emoji: '⛈️', bg: 'from-purple-500/20 to-indigo-600/20', border: 'border-purple-500/30', text: 'text-purple-400' },
    Snow: { emoji: '❄️', bg: 'from-sky-300/20 to-blue-200/20', border: 'border-sky-300/30', text: 'text-sky-300' },
    Mist: { emoji: '🌫️', bg: 'from-gray-500/20 to-slate-500/20', border: 'border-gray-400/30', text: 'text-gray-400' },
    Fog: { emoji: '🌫️', bg: 'from-gray-500/20 to-slate-500/20', border: 'border-gray-400/30', text: 'text-gray-400' },
    Haze: { emoji: '🌫️', bg: 'from-yellow-500/10 to-gray-500/20', border: 'border-yellow-400/20', text: 'text-yellow-300' },
    Smoke: { emoji: '💨', bg: 'from-gray-600/20 to-slate-600/20', border: 'border-gray-500/30', text: 'text-gray-400' },
    Sand: { emoji: '🏜️', bg: 'from-yellow-600/20 to-orange-600/20', border: 'border-yellow-500/30', text: 'text-yellow-400' },
    Default: { emoji: '🌡️', bg: 'from-blue-500/20 to-purple-500/20', border: 'border-blue-400/30', text: 'text-blue-400' },
};

const getWindDirection = (deg) => {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
};

const formatTime = (unix, timezone) => {
    return new Date((unix + timezone) * 1000).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
    });
};

const CurrentWeather = ({ data, onSave, isSaved }) => {
    const meta = WEATHER_ICONS[data.condition] || WEATHER_ICONS.Default;
    const tempC = data.temperature;
    const tempF = Math.round((tempC * 9) / 5 + 32);

    return (
        <div className={`glass-card p-6 relative overflow-hidden animate-fade-in`}>
            {/* Background gradient based on condition */}
            <div className={`absolute inset-0 bg-gradient-to-br ${meta.bg} opacity-60 pointer-events-none rounded-2xl`} />

            <div className="relative z-10">
                {/* Header row */}
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            {data.city}
                            <span className="text-slate-400 text-lg font-normal ml-2">{data.country}</span>
                        </h1>
                        <p className="text-slate-400 text-sm mt-0.5 capitalize">{data.description}</p>
                    </div>
                    <button
                        id="save-location-btn"
                        onClick={() => onSave({ city: data.city, country: data.country, coordinates: data.coordinates })}
                        disabled={isSaved}
                        className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all duration-200 ${isSaved
                                ? 'bg-green-500/20 border-green-500/40 text-green-400 cursor-default'
                                : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                    >
                        {isSaved ? '✓ Saved' : '+ Save'}
                    </button>
                </div>

                {/* Main temperature display */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-end gap-4">
                        <span className="text-8xl leading-none font-black tracking-tighter text-white">
                            {tempC}°
                        </span>
                        <div className="mb-2 space-y-1">
                            <div className="text-slate-400 text-sm">
                                <span className="text-slate-200">H:</span> {data.tempMax}°
                            </div>
                            <div className="text-slate-400 text-sm">
                                <span className="text-slate-200">L:</span> {data.tempMin}°
                            </div>
                            <div className="text-slate-500 text-xs">{tempF}°F</div>
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                        <span className={`text-7xl leading-none`}>{meta.emoji}</span>
                        <span className={`text-sm font-semibold ${meta.text}`}>{data.condition}</span>
                    </div>
                </div>

                {/* Feels like + wind row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="stat-card">
                        <span className="text-slate-500 text-xs uppercase tracking-wide">Feels Like</span>
                        <span className="text-white font-semibold text-lg">{data.feelsLike}°C</span>
                    </div>
                    <div className="stat-card">
                        <span className="text-slate-500 text-xs uppercase tracking-wide">Humidity</span>
                        <span className="text-white font-semibold text-lg">{data.humidity}%</span>
                    </div>
                    <div className="stat-card">
                        <span className="text-slate-500 text-xs uppercase tracking-wide">Wind</span>
                        <span className="text-white font-semibold text-lg">
                            {data.windSpeed} m/s
                        </span>
                        <span className="text-slate-500 text-xs">{getWindDirection(data.windDeg)}</span>
                    </div>
                    <div className="stat-card">
                        <span className="text-slate-500 text-xs uppercase tracking-wide">Visibility</span>
                        <span className="text-white font-semibold text-lg">{data.visibility} km</span>
                    </div>
                </div>

                {/* Sunrise / Sunset */}
                <div className="mt-3 flex items-center gap-6 pt-4 border-t border-white/10">
                    <div className="flex items-center gap-2 text-sm">
                        <span>🌅</span>
                        <span className="text-slate-400">Sunrise</span>
                        <span className="text-slate-200 font-medium">{formatTime(data.sunrise, data.timezone)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                        <span>🌇</span>
                        <span className="text-slate-400">Sunset</span>
                        <span className="text-slate-200 font-medium">{formatTime(data.sunset, data.timezone)}</span>
                    </div>
                    <div className="ml-auto flex items-center gap-2 text-sm">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        <span className="text-slate-500 text-xs">
                            {data.fromCache ? 'Cached' : 'Live'}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CurrentWeather;
