const express = require('express');
const router = express.Router();
const agent = require('../../ai/agent');
const { apiLimiter } = require('../../security/rateLimiter');
const { applyGuardrails } = require('../../security/guardrails');

router.post('/suggest', apiLimiter, async (req, res) => {
    try {
        const { plantType, location } = req.body;
        
        if (!plantType) return res.status(400).json({ error: "Plant type is required." });
        
        const aiResponse = await agent.suggestMarketplace(plantType, location);
        const safeResponse = applyGuardrails(aiResponse);
        
        res.json({ marketplaceOptions: safeResponse });
        
    } catch (error) {
        res.status(500).json({ error: "Could not fetch marketplace options." });
    }
});

module.exports = router;
