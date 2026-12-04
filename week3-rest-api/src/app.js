import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './config/db.js';
import studentRoutes from './routes/studentRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.resolve(__dirname, '../public')));

app.get('/api/health', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 AS ok');
    return res.status(200).json({
      success: true,
      status: 'up',
      database: rows[0]?.ok === 1 ? 'connected' : 'unknown',
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      status: 'down',
      database: 'disconnected',
      error: err.message,
    });
  }
});

app.use('/api/students', studentRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
});

export default app;
