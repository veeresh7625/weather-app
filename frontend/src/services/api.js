import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : '/api';

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach request ID for tracing
api.interceptors.request.use((config) => {
    config.headers['x-request-id'] = `frontend-${Date.now()}`;
    return config;
});

// Response interceptor — normalize error messages
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message =
            error.response?.data?.error ||
            (error.code === 'ECONNABORTED' ? 'Request timed out. Please try again.' : null) ||
            (error.code === 'ERR_NETWORK' ? 'Cannot connect to server. Is the backend running?' : null) ||
            error.message ||
            'An unknown error occurred.';

        return Promise.reject({ ...error, friendlyMessage: message });
    }
);

// ─── Weather Endpoints ───────────────────────────────────────────────────────

export const fetchCurrentWeather = async (city) => {
    const { data } = await api.get('/weather/current', { params: { city } });
    return data.data;
};

export const fetchForecast = async (city) => {
    const { data } = await api.get('/weather/forecast', { params: { city } });
    return data.data;
};

// ─── Location Endpoints ──────────────────────────────────────────────────────

export const fetchSavedLocations = async () => {
    const { data } = await api.get('/locations');
    return data.data;
};

export const saveLocation = async (payload) => {
    const { data } = await api.post('/locations', payload);
    return data.data;
};

export const deleteLocation = async (id) => {
    const { data } = await api.delete(`/locations/${id}`);
    return data;
};

// ─── Preferences Endpoints ───────────────────────────────────────────────────

export const fetchPreferences = async () => {
    const { data } = await api.get('/user/preferences');
    return data.data;
};

export const updatePreferences = async (prefs) => {
    const { data } = await api.put('/user/preferences', prefs);
    return data.data;
};

export default api;
