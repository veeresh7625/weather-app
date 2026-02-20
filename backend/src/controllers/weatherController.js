const weatherService = require('../services/weatherService');

const getCurrentWeather = async (req, res, next) => {
    try {
        const { city } = req.query;

        if (!city || city.trim().length === 0) {
            return res.status(400).json({ error: 'Query parameter "city" is required.' });
        }

        if (city.trim().length > 100) {
            return res.status(400).json({ error: 'City name is too long.' });
        }

        const data = await weatherService.getCurrentWeather(city.trim());
        res.json({ success: true, data });
    } catch (error) {
        if (error.response?.status === 404) {
            return res.status(404).json({ error: `City "${req.query.city}" not found. Check spelling or try a different city.` });
        }
        if (error.response?.status === 401) {
            return res.status(500).json({ error: 'Weather service configuration error. Contact administrator.' });
        }
        if (error.response?.status === 429) {
            return res.status(429).json({ error: 'Weather API rate limit reached. Please try again in a minute.' });
        }
        if (error.code === 'ECONNABORTED' || error.code === 'ENOTFOUND') {
            return res.status(503).json({ error: 'Unable to reach weather service. Please try again.' });
        }
        if (error.message?.includes('OPENWEATHER_API_KEY')) {
            return res.status(503).json({ error: 'Weather service is not configured. Please add your API key.' });
        }
        next(error);
    }
};

const getForecast = async (req, res, next) => {
    try {
        const { city } = req.query;

        if (!city || city.trim().length === 0) {
            return res.status(400).json({ error: 'Query parameter "city" is required.' });
        }

        const data = await weatherService.getForecast(city.trim());
        res.json({ success: true, data });
    } catch (error) {
        if (error.response?.status === 404) {
            return res.status(404).json({ error: `City "${req.query.city}" not found.` });
        }
        if (error.response?.status === 401) {
            return res.status(500).json({ error: 'Weather service configuration error.' });
        }
        if (error.message?.includes('OPENWEATHER_API_KEY')) {
            return res.status(503).json({ error: 'Weather service is not configured. Please add your API key.' });
        }
        next(error);
    }
};

const getCacheStats = (req, res) => {
    const stats = weatherService.getCacheStats();
    res.json({ success: true, data: stats });
};

module.exports = { getCurrentWeather, getForecast, getCacheStats };
