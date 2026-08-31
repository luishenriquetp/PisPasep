import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

import express from 'express';
import cors from 'cors';
import quoteRoutes from './src/routes/quotes';
import syncRoutes from './src/routes/sync';
import { getCategoriesList } from './src/controllers/categoryController';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/quotes', quoteRoutes);
app.use('/api/sync', syncRoutes);
app.get('/api/categories', getCategoriesList);

// Error handler middleware
app.use((err: any, req: any, res: any, next: any) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(Number(PORT), '0.0.0.0', () => {
    const host = 'localhost'; // Para exibição nos logs
    console.log(`✅ Server running on http://${host}:${PORT}`);
    console.log(`📍 Health check: http://${host}:${PORT}/health`);
    console.log(`📋 Quotes (list): http://${host}:${PORT}/api/quotes/list`);
    console.log(`🎲 Quotes (random): http://${host}:${PORT}/api/quotes/random`);
    console.log(`🔄 Sync Zenquotes: POST http://${host}:${PORT}/api/sync/zenquotes`);
});