const errorHandler = (err, req, res, next) => {
    const timestamp = new Date().toISOString();
    const requestId = req.headers['x-request-id'] || 'N/A';

    // Log full error in non-production
    if (process.env.NODE_ENV !== 'production') {
        console.error(`[${timestamp}] [${requestId}] Error:`, err);
    } else {
        console.error(`[${timestamp}] [${requestId}] ${err.message}`);
    }

    // Mongoose validation
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            error: Object.values(err.errors).map((e) => e.message).join(', '),
        });
    }

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid ID format.' });
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        return res.status(409).json({ error: 'Duplicate entry.' });
    }

    // Network/timeout errors
    if (err.code === 'ECONNABORTED') {
        return res.status(504).json({ error: 'Upstream service timed out.' });
    }

    if (err.code === 'ENOTFOUND') {
        return res.status(503).json({ error: 'Weather service unreachable.' });
    }

    // Default
    res.status(err.status || 500).json({
        error: process.env.NODE_ENV === 'production'
            ? 'An unexpected error occurred.'
            : err.message,
    });
};

module.exports = errorHandler;
