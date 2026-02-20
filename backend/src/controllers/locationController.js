// In-memory fallback store when MongoDB is unavailable
const memoryLocations = [];
let memoryPreferences = {
    userId: 'default',
    temperatureUnit: 'celsius',
    theme: 'dark',
    defaultCity: '',
    windSpeedUnit: 'ms',
    notifications: false,
};

let Location;
try {
    Location = require('../models/Location');
} catch (e) {
    Location = null;
}

const isMongoConnected = () => {
    try {
        const mongoose = require('mongoose');
        return mongoose.connection.readyState === 1;
    } catch {
        return false;
    }
};

// ─── Get All Saved Locations ──────────────────────────────────────────────────
const getLocations = async (req, res, next) => {
    try {
        if (isMongoConnected() && Location) {
            const locations = await Location.find({ userId: 'default' }).sort({ addedAt: -1 });
            return res.json({ success: true, data: locations, source: 'db' });
        }
        res.json({ success: true, data: memoryLocations, source: 'memory' });
    } catch (error) {
        next(error);
    }
};

// ─── Save a Location ─────────────────────────────────────────────────────────
const saveLocation = async (req, res, next) => {
    try {
        const { city, country, coordinates } = req.body;

        if (!city || typeof city !== 'string' || city.trim().length === 0) {
            return res.status(400).json({ error: 'A valid city name is required.' });
        }

        if (isMongoConnected() && Location) {
            const location = new Location({
                city: city.trim(),
                country: country || '',
                coordinates: coordinates || {},
                userId: 'default',
            });
            await location.save();
            return res.status(201).json({ success: true, data: location });
        }

        // Fallback: memory store
        const exists = memoryLocations.find(
            (l) => l.city.toLowerCase() === city.trim().toLowerCase()
        );
        if (exists) {
            return res.status(409).json({ error: 'Location already saved.' });
        }

        const newLoc = {
            _id: Date.now().toString(),
            city: city.trim(),
            country: country || '',
            coordinates: coordinates || {},
            userId: 'default',
            addedAt: new Date().toISOString(),
            isPrimary: false,
        };
        memoryLocations.unshift(newLoc);
        res.status(201).json({ success: true, data: newLoc, source: 'memory' });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ error: 'This location is already saved.' });
        }
        next(error);
    }
};

// ─── Delete a Location ────────────────────────────────────────────────────────
const deleteLocation = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (isMongoConnected() && Location) {
            const location = await Location.findOneAndDelete({ _id: id, userId: 'default' });
            if (!location) return res.status(404).json({ error: 'Location not found.' });
            return res.json({ success: true, message: 'Location removed.' });
        }

        const idx = memoryLocations.findIndex((l) => l._id === id);
        if (idx === -1) return res.status(404).json({ error: 'Location not found.' });
        memoryLocations.splice(idx, 1);
        res.json({ success: true, message: 'Location removed.' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getLocations, saveLocation, deleteLocation };
