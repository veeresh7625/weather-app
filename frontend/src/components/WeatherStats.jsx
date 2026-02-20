import {
    Droplets,
    Gauge,
    Wind,
    Eye,
    Thermometer,
    Navigation,
} from 'lucide-react';

const Stat = ({ icon: Icon, label, value, sub, color }) => (
    <div className="stat-card animate-fade-in">
        <div className={`w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center mb-2`}>
            <Icon size={16} className={color || 'text-blue-400'} />
        </div>
        <span className="text-slate-500 text-xs uppercase tracking-wide">{label}</span>
        <span className="text-white font-semibold text-lg leading-tight">{value}</span>
        {sub && <span className="text-slate-500 text-xs">{sub}</span>}
    </div>
);

const getWindDescription = (speed) => {
    if (speed < 0.5) return 'Calm';
    if (speed < 1.5) return 'Light air';
    if (speed < 3.3) return 'Light breeze';
    if (speed < 5.5) return 'Gentle breeze';
    if (speed < 7.9) return 'Moderate breeze';
    if (speed < 10.7) return 'Fresh breeze';
    if (speed < 13.8) return 'Strong breeze';
    if (speed < 17.1) return 'High wind';
    return 'Storm';
};

const getHumidityDescription = (h) => {
    if (h < 30) return 'Dry';
    if (h < 60) return 'Comfortable';
    if (h < 75) return 'Humid';
    return 'Very humid';
};

const WeatherStats = ({ data }) => {
    if (!data) return null;

    return (
        <div className="glass-card p-6 animate-slide-up">
            <h2 className="text-white font-semibold text-base mb-4">Detailed Conditions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Stat
                    icon={Thermometer}
                    label="Feels Like"
                    value={`${data.feelsLike}°C`}
                    sub={data.feelsLike < data.temperature ? 'Colder than actual' : data.feelsLike > data.temperature ? 'Warmer than actual' : 'Same as actual'}
                    color="text-orange-400"
                />
                <Stat
                    icon={Droplets}
                    label="Humidity"
                    value={`${data.humidity}%`}
                    sub={getHumidityDescription(data.humidity)}
                    color="text-blue-400"
                />
                <Stat
                    icon={Gauge}
                    label="Pressure"
                    value={`${data.pressure} hPa`}
                    sub={data.pressure > 1015 ? 'High pressure' : data.pressure < 1000 ? 'Low pressure' : 'Normal'}
                    color="text-purple-400"
                />
                <Stat
                    icon={Wind}
                    label="Wind Speed"
                    value={`${data.windSpeed} m/s`}
                    sub={getWindDescription(data.windSpeed)}
                    color="text-cyan-400"
                />
                <Stat
                    icon={Navigation}
                    label="Wind Direction"
                    value={`${data.windDeg}°`}
                    sub={data.windGust ? `Gusts: ${data.windGust} m/s` : 'No gusts'}
                    color="text-teal-400"
                />
                <Stat
                    icon={Eye}
                    label="Visibility"
                    value={`${data.visibility} km`}
                    sub={data.visibility >= 10 ? 'Excellent' : data.visibility >= 5 ? 'Good' : data.visibility >= 2 ? 'Moderate' : 'Poor'}
                    color="text-green-400"
                />
            </div>
        </div>
    );
};

export default WeatherStats;
