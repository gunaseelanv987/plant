const express = require('express');
const router = express.Router();
const agent = require('../../ai/agent');
const { applyGuardrails } = require('../../security/guardrails');
const { aiLimiter } = require('../../security/rateLimiter');
const { validateInputData } = require('../../security/validation');

// Disease analysis route
router.post('/disease', aiLimiter, validateInputData, async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ error: "Plant description required." });
        
        const aiResponse = await agent.evaluateDisease(text);
        const safeResponse = applyGuardrails(aiResponse);
        
        res.json({ result: safeResponse });
    } catch (error) {
        res.status(500).json({ error: "Analysis failed. Please try again later." });
    }
});

// Chatbot interactions
router.post('/chat', aiLimiter, validateInputData, async (req, res) => {
    try {
        const { message, history } = req.body;
        if (!message) return res.status(400).json({ error: "Message required." });

        const messages = history || [];
        messages.push({ role: "user", content: message });
        
        const aiResponse = await agent.generalChat(messages);
        const safeResponse = applyGuardrails(aiResponse);
        
        res.json({ reply: safeResponse });
    } catch (error) {
        res.status(500).json({ error: "Chat service unavailable." });
    }
});

module.exports = router;
