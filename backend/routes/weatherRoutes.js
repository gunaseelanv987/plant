const express = require('express');
const router = express.Router();
const agent = require('../../ai/agent');
const { applyGuardrails } = require('../../security/guardrails');
const { getWeatherByLocation } = require('../../services/weatherService');
const { apiLimiter } = require('../../security/rateLimiter');

router.post('/care', apiLimiter, async (req, res) => {
    try {
        const { plantType, lat, lon } = req.body;
        
        if (!plantType) return res.status(400).json({ error: "Plant type is required." });
        
        // Mock fallback coordinates if user denied GPS to preserve privacy
        const finalLat = lat || 51.5074;
        const finalLon = lon || -0.1278;

        const weatherInfo = await getWeatherByLocation(finalLat, finalLon);
        
        const aiResponse = await agent.recommendCare(plantType, weatherInfo);
        const safeResponse = applyGuardrails(aiResponse);
        
        res.json({
            weather: weatherInfo,
            recommendation: safeResponse
        });
        
    } catch (error) {
        res.status(500).json({ error: "Could not generate care recommendations." });
    }
});

module.exports = router;
