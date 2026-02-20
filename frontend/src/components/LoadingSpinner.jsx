const LoadingSpinner = ({ message = 'Fetching weather data...' }) => (
    <div className="flex flex-col items-center justify-center py-20 gap-6 animate-fade-in">
        {/* Concentric ring animation */}
        <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-blue-500/20" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 animate-spin" />
            <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-cyan-400 animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }} />
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl">🌤️</span>
            </div>
        </div>
        <div className="text-center">
            <p className="text-slate-300 font-medium">{message}</p>
            <p className="text-slate-600 text-sm mt-1">Contacting our secure backend...</p>
        </div>
    </div>
);

export default LoadingSpinner;
