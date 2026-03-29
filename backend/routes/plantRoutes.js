const express = require('express');
const router = express.Router();
const multer = require('multer');
const { analyzeImageNet } = require('../../services/aiService');
const { aiLimiter } = require('../../security/rateLimiter');

// Setup multer for memory storage (good for CodeSandbox / small server footprint)
const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Not an image! Please upload an image.'), false);
    }
});

router.post('/upload', aiLimiter, upload.single('plantImage'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No image provided." });

        // Buffer representation of the image
        const imageBuffer = req.file.buffer;
        
        const results = await analyzeImageNet(imageBuffer);
        
        res.json({
            message: "Image processed successfully",
            predictions: results
        });
        
    } catch (error) {
        res.status(500).json({ error: error.message || "Failed to process image." });
    }
});

module.exports = router;
