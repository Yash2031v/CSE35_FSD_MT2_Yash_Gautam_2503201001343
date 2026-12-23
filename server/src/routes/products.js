import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  searchProducts,
} from '../services/productService.js';

const router = Router();

function parsePagination(query) {
  const rawLimit = query.limit !== undefined ? Number(query.limit) : 30;
  const rawSkip = query.skip !== undefined ? Number(query.skip) : 0;

  const limit = Number.isInteger(rawLimit) && rawLimit >= 0 && rawLimit <= 200 ? rawLimit : 30;
  const skip = Number.isInteger(rawSkip) && rawSkip >= 0 ? rawSkip : 0;

  return { limit, skip };
}

// GET /products - Get all products
router.get('/', async (req, res, next) => {
  try {
    const { limit, skip } = parsePagination(req.query);
    const data = await getAllProducts({ limit, skip });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /products/search?q=phone - Search products
// IMPORTANT: Must be defined BEFORE /products/:id
router.get('/search', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const { limit, skip } = parsePagination(req.query);

    if (!q) {
      const data = await getAllProducts({ limit, skip });
      return res.json(data);
    }

    const data = await searchProducts(q, { limit, skip });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /products/:id - Get product by id
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid product ID. Must be a positive integer.' });
    }

    const product = await getProductById(id);
    res.json(product);
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: `Product with id ${req.params.id} not found.` });
    }
    next(err);
  }
});

export default router;
