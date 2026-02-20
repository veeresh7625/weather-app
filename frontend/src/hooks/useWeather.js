import { useState, useCallback, useRef } from 'react';
import { fetchCurrentWeather, fetchForecast } from '../services/api';

const RETRY_DELAYS = [1000, 2000, 4000]; // exponential-like backoff

export const useWeather = () => {
    const [current, setCurrent] = useState(null);
    const [forecast, setForecast] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [lastCity, setLastCity] = useState('');

    const retryCount = useRef(0);
    const abortRef = useRef(null);

    const loadWeather = useCallback(async (city, attempt = 0) => {
        if (!city?.trim()) return;

        // Cancel previous in-flight request
        if (abortRef.current) {
            abortRef.current.abort();
        }

        setLoading(true);
        setError(null);
        setLastCity(city.trim());
        retryCount.current = attempt;

        try {
            const [currentData, forecastData] = await Promise.all([
                fetchCurrentWeather(city.trim()),
                fetchForecast(city.trim()),
            ]);

            setCurrent(currentData);
            setForecast(forecastData);
            retryCount.current = 0;
        } catch (err) {
            const message = err.friendlyMessage || err.message || 'Failed to load weather data.';

            // Auto-retry on network errors (not 404 or 400)
            const status = err.response?.status;
            const shouldRetry = !status || status >= 500;

            if (shouldRetry && attempt < RETRY_DELAYS.length) {
                const delay = RETRY_DELAYS[attempt];
                setError(`${message} Retrying in ${delay / 1000}s...`);
                setTimeout(() => loadWeather(city, attempt + 1), delay);
            } else {
                setError(message);
                setLoading(false);
            }
            return;
        }

        setLoading(false);
    }, []);

    const retry = useCallback(() => {
        if (lastCity) loadWeather(lastCity, 0);
    }, [lastCity, loadWeather]);

    const reset = useCallback(() => {
        setCurrent(null);
        setForecast(null);
        setError(null);
        setLastCity('');
        retryCount.current = 0;
    }, []);

    return {
        current,
        forecast,
        loading,
        error,
        lastCity,
        loadWeather,
        retry,
        reset,
    };
};
