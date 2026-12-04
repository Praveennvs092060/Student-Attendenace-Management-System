const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const studentRoutes = require('./routes/studentRoutes');

function createApp() {
  const app = express();

  const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(null, true);
        }
      },
    })
  );

  app.use(express.json({ limit: '1mb' }));

  app.use('/api', studentRoutes);

  app.use('/api', (req, res) => {
    res.status(404).json({ message: `API endpoint not found: ${req.method} ${req.originalUrl}` });
  });

  // Serve built React frontend in production if client/dist exists
  const clientDistPath = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use((err, req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ message: 'Malformed JSON in request body.' });
    }
    console.error('[API Error]', err);
    return res.status(err.statusCode || 500).json({
      message: err.message || 'Internal server error.',
    });
  });

  return app;
}

module.exports = { createApp };
