import { AlertTriangle, RefreshCw, Wifi, Server } from 'lucide-react';

const getErrorType = (message = '') => {
    const lower = message.toLowerCase();
    if (lower.includes('not found') || lower.includes('check spelling')) return 'not_found';
    if (lower.includes('network') || lower.includes('connect') || lower.includes('cannot')) return 'network';
    if (lower.includes('rate limit')) return 'rate_limit';
    if (lower.includes('configured') || lower.includes('api key')) return 'config';
    return 'generic';
};

const ErrorMessage = ({ message, onRetry, city }) => {
    const type = getErrorType(message);

    const errorConfig = {
        not_found: {
            icon: '🗺️',
            title: 'City Not Found',
            hint: `"${city}" wasn't recognized. Try a different spelling or a major nearby city.`,
            showRetry: false,
        },
        network: {
            icon: <Wifi size={32} className="text-red-400" />,
            title: 'Connection Error',
            hint: 'Cannot reach the backend server. Ensure it is running on port 5000.',
            showRetry: true,
        },
        rate_limit: {
            icon: '⏱️',
            title: 'Rate Limit Reached',
            hint: 'Too many requests. Please wait a moment before trying again.',
            showRetry: true,
        },
        config: {
            icon: <Server size={32} className="text-amber-400" />,
            title: 'Service Not Configured',
            hint: 'The backend is missing the OpenWeatherMap API key. Add OPENWEATHER_API_KEY to backend/.env',
            showRetry: false,
        },
        generic: {
            icon: <AlertTriangle size={32} className="text-red-400" />,
            title: 'Something Went Wrong',
            hint: message,
            showRetry: true,
        },
    };

    const cfg = errorConfig[type];

    return (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center gap-4 animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-3xl">
                {typeof cfg.icon === 'string' ? cfg.icon : cfg.icon}
            </div>
            <div>
                <h3 className="text-white font-semibold text-lg mb-1">{cfg.title}</h3>
                <p className="text-slate-400 text-sm max-w-md leading-relaxed">{cfg.hint}</p>
            </div>
            {type === 'config' && (
                <div className="glass-card p-4 text-left mt-2 max-w-md w-full">
                    <p className="text-xs text-slate-400 font-mono">
                        # backend/.env<br />
                        <span className="text-green-400">OPENWEATHER_API_KEY</span>=your_key_here
                    </p>
                    <a
                        href="https://openweathermap.org/api"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 text-xs mt-2 block underline underline-offset-2"
                    >
                        Get a free API key →
                    </a>
                </div>
            )}
            {cfg.showRetry && onRetry && (
                <button
                    id="retry-weather-btn"
                    onClick={onRetry}
                    className="btn-primary flex items-center gap-2 mt-2"
                >
                    <RefreshCw size={15} />
                    Try Again
                </button>
            )}
        </div>
    );
};

export default ErrorMessage;
