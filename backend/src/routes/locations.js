const express = require('express');
const router = express.Router();
const { getLocations, saveLocation, deleteLocation } = require('../controllers/locationController');

// GET /api/locations
router.get('/', getLocations);

// POST /api/locations
router.post('/', saveLocation);

// DELETE /api/locations/:id
router.delete('/:id', deleteLocation);

module.exports = router;
