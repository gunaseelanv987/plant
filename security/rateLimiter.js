const rateLimit = require('express-rate-limit');

// Prevent abuse of the system
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
    standardHeaders: true, 
    legacyHeaders: false, 
    message: { error: 'Too many requests from this IP, please try again after 15 minutes' }
});

// A stricter limit specifically for AI requests to prevent API resource drain
const aiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, 
    limit: 50, 
    message: { error: 'You have reached your hourly AI usage limit.' }
});

module.exports = { apiLimiter, aiLimiter };
