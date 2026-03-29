const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security & Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend'))); // Serve static files for frontend

// Route Imports
const aiRoutes = require('./routes/aiRoutes');
const plantRoutes = require('./routes/plantRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const marketRoutes = require('./routes/marketRoutes');

// API Routing
app.use('/api/ai', aiRoutes);
app.use('/api/plants', plantRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/market', marketRoutes);

// Fallback to frontend index for unknown routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`🌿 Plants Analyser AI server running on http://localhost:${PORT}`);
});
