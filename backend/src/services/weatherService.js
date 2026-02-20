const axios = require('axios');
const NodeCache = require('node-cache');

// Cache with TTL: current weather 10min, forecast 30min
const currentCache = new NodeCache({ stdTTL: 600, checkperiod: 120 });
const forecastCache = new NodeCache({ stdTTL: 1800, checkperiod: 300 });

const BASE_URL = 'https://api.openweathermap.org/data/2.5';

const getApiKey = () => {
    const key = process.env.OPENWEATHER_API_KEY;
    if (!key) {
        throw new Error('OPENWEATHER_API_KEY is not configured. Please add it to your .env file.');
    }
    return key;
};

// ─── Transform Functions ─────────────────────────────────────────────────────

const transformCurrentWeather = (data) => ({
    city: data.name,
    country: data.sys.country,
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    tempMin: Math.round(data.main.temp_min),
    tempMax: Math.round(data.main.temp_max),
    humidity: data.main.humidity,
    pressure: data.main.pressure,
    visibility: Math.round((data.visibility || 0) / 1000),
    windSpeed: Math.round(data.wind.speed * 10) / 10,
    windDeg: data.wind.deg || 0,
    windGust: data.wind.gust ? Math.round(data.wind.gust * 10) / 10 : null,
    condition: data.weather[0].main,
    description: data.weather[0].description,
    icon: data.weather[0].icon,
    sunrise: data.sys.sunrise,
    sunset: data.sys.sunset,
    timezone: data.timezone,
    coordinates: { lat: data.coord.lat, lon: data.coord.lon },
    timestamp: Date.now(),
});

const transformForecast = (data) => {
    // Group by date for daily summary
    const dailyMap = {};

    data.list.forEach((item) => {
        const date = new Date(item.dt * 1000).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        });

        if (!dailyMap[date]) {
            dailyMap[date] = { date, dt: item.dt, temps: [], conditions: [], icons: [], humidity: [], windSpeed: [], pop: [] };
        }

        dailyMap[date].temps.push(item.main.temp);
        dailyMap[date].conditions.push(item.weather[0].main);
        dailyMap[date].icons.push(item.weather[0].icon);
        dailyMap[date].humidity.push(item.main.humidity);
        dailyMap[date].windSpeed.push(item.wind.speed);
        dailyMap[date].pop.push(item.pop || 0);
    });

    const daily = Object.values(dailyMap).slice(0, 5).map((day) => ({
        date: day.date,
        dt: day.dt,
        maxTemp: Math.round(Math.max(...day.temps)),
        minTemp: Math.round(Math.min(...day.temps)),
        avgTemp: Math.round(day.temps.reduce((a, b) => a + b, 0) / day.temps.length),
        condition: day.conditions[Math.floor(day.conditions.length / 2)],
        icon: day.icons[0].replace('n', 'd'), // prefer day icons
        humidity: Math.round(day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length),
        windSpeed: Math.round((day.windSpeed.reduce((a, b) => a + b, 0) / day.windSpeed.length) * 10) / 10,
        precipitationChance: Math.round(Math.max(...day.pop) * 100),
    }));

    // Hourly for next 24 hours (8 * 3h intervals)
    const hourly = data.list.slice(0, 8).map((item) => ({
        time: new Date(item.dt * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        dt: item.dt,
        temp: Math.round(item.main.temp),
        feelsLike: Math.round(item.main.feels_like),
        condition: item.weather[0].main,
        icon: item.weather[0].icon,
        humidity: item.main.humidity,
        windSpeed: Math.round(item.wind.speed * 10) / 10,
        precipitationChance: Math.round((item.pop || 0) * 100),
    }));

    return {
        city: data.city.name,
        country: data.city.country,
        daily,
        hourly,
        timestamp: Date.now(),
    };
};

// ─── Service Methods ─────────────────────────────────────────────────────────

const getCurrentWeather = async (city) => {
    const cacheKey = `current_${city.toLowerCase().trim()}`;
    const cached = currentCache.get(cacheKey);
    if (cached) return { ...cached, fromCache: true };

    const apiKey = getApiKey();
    try {
        const response = await axios.get(`${BASE_URL}/weather`, {
            params: { q: city, appid: apiKey, units: 'metric' },
            timeout: 10000,
        });

        const data = transformCurrentWeather(response.data);
        currentCache.set(cacheKey, data);
        return { ...data, fromCache: false };
    } catch (error) {
        if (error.response?.status === 401) {
            console.log(`[Demo Mode] using mock data for current weather (${city})`);
            const mockData = transformCurrentWeather({
                name: city,
                sys: { country: 'MOCK', sunrise: Math.floor(Date.now() / 1000) - 10000, sunset: Math.floor(Date.now() / 1000) + 40000 },
                main: { temp: 22, feels_like: 23, temp_min: 19, temp_max: 25, humidity: 45, pressure: 1012 },
                visibility: 10000,
                wind: { speed: 4.5, deg: 180 },
                weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
                timezone: 0,
                coord: { lat: 0, lon: 0 }
            });
            return { ...mockData, fromCache: false, isDemoMock: true };
        }
        throw error;
    }
};

const getForecast = async (city) => {
    const cacheKey = `forecast_${city.toLowerCase().trim()}`;
    const cached = forecastCache.get(cacheKey);
    if (cached) return { ...cached, fromCache: true };

    const apiKey = getApiKey();
    try {
        const response = await axios.get(`${BASE_URL}/forecast`, {
            params: { q: city, appid: apiKey, units: 'metric', cnt: 40 },
            timeout: 10000,
        });

        const data = transformForecast(response.data);
        forecastCache.set(cacheKey, data);
        return { ...data, fromCache: false };
    } catch (error) {
        if (error.response?.status === 401) {
            console.log(`[Demo Mode] using mock data for forecast (${city})`);
            const list = [];
            for (let i = 0; i < 40; i++) {
                list.push({
                    dt: Math.floor(Date.now() / 1000) + i * 10800,
                    main: { temp: 20 + Math.random() * 5, feels_like: 21, humidity: 50 + Math.floor(Math.random() * 10) },
                    weather: [{ main: i % 2 === 0 ? 'Clear' : 'Clouds', description: 'few clouds', icon: i % 2 === 0 ? '01d' : '02d' }],
                    wind: { speed: 3.5 },
                    pop: i % 5 === 0 ? 0.3 : 0
                });
            }
            const data = transformForecast({
                city: { name: city, country: 'MOCK' },
                list
            });
            return { ...data, fromCache: false, isDemoMock: true };
        }
        throw error;
    }
};

const getCacheStats = () => ({
    currentWeather: currentCache.getStats(),
    forecast: forecastCache.getStats(),
});

module.exports = { getCurrentWeather, getForecast, getCacheStats };
