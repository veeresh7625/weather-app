import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="glass-card px-4 py-3 shadow-xl shadow-black/40 border-blue-500/30">
            <p className="text-blue-300 font-semibold text-sm mb-2">{label}</p>
            {payload.map((entry) => (
                <div key={entry.name} className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span className="text-slate-400 capitalize">{entry.name}:</span>
                    <span className="text-white font-medium">{Math.round(entry.value)}°C</span>
                </div>
            ))}
        </div>
    );
};

const ForecastChart = ({ hourly }) => {
    if (!hourly?.length) return null;

    const avg = Math.round(hourly.reduce((s, h) => s + h.temp, 0) / hourly.length);

    return (
        <div className="glass-card p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-5">
                <h2 className="text-white font-semibold text-base">24-Hour Temperature</h2>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                        <span className="w-3 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 inline-block rounded" />
                        Temperature
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-3 h-0.5 bg-purple-500/60 inline-block rounded" />
                        Feels Like
                    </span>
                </div>
            </div>

            <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={hourly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="feelsGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                        </linearGradient>
                    </defs>

                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(255,255,255,0.05)"
                        vertical={false}
                    />

                    <XAxis
                        dataKey="time"
                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                    />
                    <YAxis
                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `${v}°`}
                        domain={['dataMin - 3', 'dataMax + 3']}
                    />

                    <Tooltip content={<CustomTooltip />} />

                    <ReferenceLine
                        y={avg}
                        stroke="rgba(255,255,255,0.1)"
                        strokeDasharray="4 4"
                        label={{ value: `Avg ${avg}°`, fill: '#64748b', fontSize: 10 }}
                    />

                    <Area
                        type="monotone"
                        dataKey="feelsLike"
                        name="feels like"
                        stroke="#a855f7"
                        strokeWidth={1.5}
                        fill="url(#feelsGradient)"
                        strokeDasharray="4 4"
                        dot={false}
                    />
                    <Area
                        type="monotone"
                        dataKey="temp"
                        name="temperature"
                        stroke="#3b82f6"
                        strokeWidth={2.5}
                        fill="url(#tempGradient)"
                        dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4, stroke: '#1e40af' }}
                        activeDot={{ r: 6, fill: '#60a5fa', stroke: '#fff', strokeWidth: 2 }}
                    />
                </AreaChart>
            </ResponsiveContainer>

            {/* Precipitation row */}
            <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-xs text-slate-500 mb-2.5 uppercase tracking-wide font-medium">Precipitation Chance</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {hourly.map((h, i) => (
                        <div key={i} className="flex flex-col items-center gap-1.5 min-w-[52px]">
                            <span className="text-xs text-slate-500">{h.time}</span>
                            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-700"
                                    style={{ width: `${h.precipitationChance || 0}%` }}
                                />
                            </div>
                            <span className="text-xs text-blue-400 font-medium">{h.precipitationChance || 0}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ForecastChart;
