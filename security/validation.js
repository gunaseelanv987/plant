const validateInputData = (req, res, next) => {
    // Basic text sanitization
    if (req.body.text && typeof req.body.text !== 'string') {
        return res.status(400).json({ error: "Invalid text format. Must be a string." });
    }
    
    if (req.body.text && req.body.text.length > 500) {
        return res.status(400).json({ error: "Input text is too long. Please keep it under 500 characters." });
    }

    next();
};

module.exports = { validateInputData };
