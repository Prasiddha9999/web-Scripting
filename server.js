const express = require('express');
const path = require('path');
const fs = require('fs');
const { scrapeContainerData } = require('./containerService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.get('/', (req, res) => {
  res.render('index');
});

app.get('/api/container/:containerId', async (req, res) => {
  try {
    const { containerId } = req.params;
    const data = await scrapeContainerData(containerId);
    res.json({
      success: true,
      data: data,
      containerId: containerId
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/container', async (req, res) => {
  try {
    const { containerId } = req.body;
    console.log(`🔍 API request for container: ${containerId}`);

    if (!containerId) {
      return res.status(400).json({
        success: false,
        error: 'Container ID is required'
      });
    }

    const data = await scrapeContainerData(containerId);
    console.log(`✅ API response for ${containerId}: ${data.length} records`);

    res.json({
      success: true,
      data: data,
      containerId: containerId,
      recordCount: data.length
    });
  } catch (error) {
    console.error(`❌ API error for container ${req.body.containerId}:`, error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
