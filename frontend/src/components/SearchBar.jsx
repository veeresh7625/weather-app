import { useState, useRef, useEffect } from 'react';
import { Search, X, MapPin } from 'lucide-react';

const POPULAR_CITIES = [
    'London', 'New York', 'Tokyo', 'Paris', 'Sydney',
    'Dubai', 'Singapore', 'Mumbai', 'Berlin', 'Toronto',
    'Los Angeles', 'Chicago', 'Seoul', 'Bangkok', 'Istanbul',
];

const SearchBar = ({ onSearch, loading }) => {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [focused, setFocused] = useState(false);
    const inputRef = useRef(null);

    const handleChange = (e) => {
        const val = e.target.value;
        setQuery(val);

        if (val.length >= 1) {
            const filtered = POPULAR_CITIES.filter((c) =>
                c.toLowerCase().startsWith(val.toLowerCase())
            );
            setSuggestions(filtered.slice(0, 5));
        } else {
            setSuggestions(POPULAR_CITIES.slice(0, 6));
        }
    };

    const handleFocus = () => {
        setFocused(true);
        if (!query) setSuggestions(POPULAR_CITIES.slice(0, 6));
    };

    const handleBlur = () => {
        setTimeout(() => setFocused(false), 150);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim());
            setSuggestions([]);
            setFocused(false);
        }
    };

    const handleSuggestion = (city) => {
        setQuery(city);
        onSearch(city);
        setSuggestions([]);
        setFocused(false);
    };

    const handleClear = () => {
        setQuery('');
        setSuggestions([]);
        inputRef.current?.focus();
    };

    const showDropdown = focused && suggestions.length > 0;

    return (
        <div className="relative w-full max-w-lg">
            <form onSubmit={handleSubmit} className="relative">
                <div
                    className={`flex items-center gap-3 glass-card px-4 py-3 transition-all duration-300 ${focused
                            ? 'border-blue-500/60 shadow-lg shadow-blue-500/20 bg-white/8'
                            : 'hover:border-white/20'
                        }`}
                >
                    <Search
                        size={18}
                        className={`shrink-0 transition-colors duration-200 ${focused ? 'text-blue-400' : 'text-slate-400'
                            }`}
                    />
                    <input
                        ref={inputRef}
                        id="city-search"
                        type="text"
                        value={query}
                        onChange={handleChange}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        placeholder="Search city (e.g. London, Tokyo)..."
                        className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none"
                        autoComplete="off"
                        aria-label="Search for a city"
                        aria-autocomplete="list"
                        aria-expanded={showDropdown}
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="shrink-0 text-slate-500 hover:text-slate-300 transition-colors"
                            aria-label="Clear search"
                        >
                            <X size={16} />
                        </button>
                    )}
                    <button
                        type="submit"
                        disabled={loading || !query.trim()}
                        id="search-submit-btn"
                        className="shrink-0 btn-primary text-sm px-4 py-1.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                        {loading ? (
                            <span className="flex items-center gap-1.5">
                                <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                Searching
                            </span>
                        ) : (
                            'Search'
                        )}
                    </button>
                </div>
            </form>

            {/* Autocomplete Dropdown */}
            {showDropdown && (
                <div className="absolute top-full left-0 right-0 mt-2 glass-card border-white/15 overflow-hidden z-50 animate-fade-in shadow-xl shadow-black/40">
                    <div className="px-3 py-2 border-b border-white/10">
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-medium">
                            {query ? 'Suggestions' : 'Popular Cities'}
                        </span>
                    </div>
                    {suggestions.map((city) => (
                        <button
                            key={city}
                            type="button"
                            onClick={() => handleSuggestion(city)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/8 transition-colors text-left"
                        >
                            <MapPin size={14} className="text-blue-400 shrink-0" />
                            <span className="text-sm text-slate-200">{city}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SearchBar;
