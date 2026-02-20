let memoryPreferences = {
    userId: 'default',
    temperatureUnit: 'celsius',
    theme: 'dark',
    defaultCity: '',
    windSpeedUnit: 'ms',
    notifications: false,
};

let UserPreferences;
try {
    UserPreferences = require('../models/UserPreferences');
} catch (e) {
    UserPreferences = null;
}

const isMongoConnected = () => {
    try {
        const mongoose = require('mongoose');
        return mongoose.connection.readyState === 1;
    } catch {
        return false;
    }
};

const getPreferences = async (req, res, next) => {
    try {
        if (isMongoConnected() && UserPreferences) {
            let prefs = await UserPreferences.findOne({ userId: 'default' });
            if (!prefs) prefs = await UserPreferences.create({ userId: 'default' });
            return res.json({ success: true, data: prefs });
        }
        res.json({ success: true, data: memoryPreferences, source: 'memory' });
    } catch (error) {
        next(error);
    }
};

const updatePreferences = async (req, res, next) => {
    try {
        const allowed = ['temperatureUnit', 'theme', 'defaultCity', 'windSpeedUnit', 'notifications'];
        const updates = {};
        allowed.forEach((key) => {
            if (req.body[key] !== undefined) updates[key] = req.body[key];
        });

        if (isMongoConnected() && UserPreferences) {
            const prefs = await UserPreferences.findOneAndUpdate(
                { userId: 'default' },
                { ...updates, updatedAt: new Date() },
                { new: true, upsert: true }
            );
            return res.json({ success: true, data: prefs });
        }

        memoryPreferences = { ...memoryPreferences, ...updates };
        res.json({ success: true, data: memoryPreferences, source: 'memory' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getPreferences, updatePreferences };
