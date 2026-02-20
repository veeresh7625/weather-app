const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
    city: {
        type: String,
        required: [true, 'City name is required'],
        trim: true,
        maxlength: [100, 'City name cannot exceed 100 characters'],
    },
    country: { type: String, trim: true, maxlength: 10 },
    coordinates: {
        lat: { type: Number },
        lon: { type: Number },
    },
    // Prepared for future multi-user auth
    userId: { type: String, default: 'default', index: true },
    addedAt: { type: Date, default: Date.now },
    isPrimary: { type: Boolean, default: false },
});

// Prevent duplicate cities per user
locationSchema.index({ city: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Location', locationSchema);
