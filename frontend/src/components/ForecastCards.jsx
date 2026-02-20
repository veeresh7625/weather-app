const CONDITION_ICON = {
    Clear: '☀️',
    Clouds: '☁️',
    Rain: '🌧️',
    Drizzle: '🌦️',
    Thunderstorm: '⛈️',
    Snow: '❄️',
    Mist: '🌫️',
    Fog: '🌫️',
    Haze: '🌫️',
};

const ForecastCards = ({ daily }) => {
    if (!daily?.length) return null;

    return (
        <div className="glass-card p-6 animate-slide-up">
            <h2 className="text-white font-semibold text-base mb-4">5-Day Forecast</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {daily.map((day, i) => (
                    <div
                        key={day.dt}
                        className="glass-card p-4 text-center hover:bg-white/10 transition-all duration-200 hover:scale-[1.02] cursor-default"
                        style={{ animationDelay: `${i * 80}ms` }}
                    >
                        <p className="text-slate-400 text-xs font-medium mb-3">{day.date}</p>
                        <span className="text-3xl block mb-3">
                            {CONDITION_ICON[day.condition] || '🌡️'}
                        </span>
                        <div className="space-y-1 mb-3">
                            <p className="text-white font-bold text-lg">{day.maxTemp}°</p>
                            <p className="text-slate-500 text-sm">{day.minTemp}°</p>
                        </div>
                        <p className="text-slate-500 text-xs capitalize mb-2">{day.condition}</p>
                        <div className="flex items-center justify-center gap-1 text-blue-400 text-xs">
                            <span>💧</span>
                            <span>{day.precipitationChance}%</span>
                        </div>
                        {day.windSpeed > 0 && (
                            <div className="flex items-center justify-center gap-1 text-slate-500 text-xs mt-1">
                                <span>💨</span>
                                <span>{day.windSpeed}m/s</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ForecastCards;
