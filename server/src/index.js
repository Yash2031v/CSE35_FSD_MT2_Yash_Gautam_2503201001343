import express from 'express';
import cors from 'cors';
import productsRouter from './routes/products.js';
import cartRouter from './routes/cart.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount API routes
app.use('/products', productsRouter);
app.use('/cart', cartRouter);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// Centralized error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  console.error(`[${req.method} ${req.originalUrl}]`, err.message);
  res.status(status).json({
    error: status >= 500 ? 'Internal server error. Please try again later.' : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`Shopping Cart API running at http://localhost:${PORT}`);
});
