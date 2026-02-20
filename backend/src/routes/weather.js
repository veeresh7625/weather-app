const express = require('express');
const router = express.Router();
const { getCurrentWeather, getForecast, getCacheStats } = require('../controllers/weatherController');

// GET /api/weather/current?city=London
router.get('/current', getCurrentWeather);

// GET /api/weather/forecast?city=London
router.get('/forecast', getForecast);

// GET /api/weather/cache-stats (admin/debug)
router.get('/cache-stats', getCacheStats);

module.exports = router;
