const mongoose = require('mongoose');

const preferencesSchema = new mongoose.Schema({
    userId: { type: String, default: 'default', unique: true, index: true },
    temperatureUnit: {
        type: String,
        enum: ['celsius', 'fahrenheit'],
        default: 'celsius',
    },
    theme: {
        type: String,
        enum: ['dark', 'light', 'auto'],
        default: 'dark',
    },
    defaultCity: { type: String, default: '', trim: true },
    windSpeedUnit: {
        type: String,
        enum: ['ms', 'kmh', 'mph'],
        default: 'ms',
    },
    notifications: { type: Boolean, default: false },
    updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('UserPreferences', preferencesSchema);
