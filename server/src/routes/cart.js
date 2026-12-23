import { Router } from 'express';
import { getProductById } from '../services/productService.js';
import {
  addToCart,
  clearCart,
  getCart,
  getCartSummary,
  removeFromCart,
  updateCartItemQuantity,
} from '../store/cartStore.js';

const router = Router();

// GET /cart/summary - Cart summary
// IMPORTANT: Defined before parameterized routes
router.get('/summary', (req, res) => {
  res.json(getCartSummary());
});

// GET /cart - Show cart
router.get('/', (req, res) => {
  res.json({
    items: getCart(),
    summary: getCartSummary(),
  });
});

// POST /cart - Add item
router.post('/', async (req, res, next) => {
  try {
    const rawProductId = req.body?.productId ?? req.body?.id;
    const rawQuantity = req.body?.quantity ?? 1;

    const productId = Number(rawProductId);
    const quantity = Number(rawQuantity);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'productId must be a positive integer.' });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: 'quantity must be a positive integer.' });
    }

    // Always look up authoritative product details from DummyJSON on the server
    const product = await getProductById(productId);
    const item = addToCart(product, quantity);

    res.status(201).json({
      message: `Added "${item.title}" to cart.`,
      item,
      items: getCart(),
      summary: getCartSummary(),
    });
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    next(err);
  }
});

// PUT /cart/:id - Update quantity
router.put('/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const quantity = Number(req.body?.quantity);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid cart item ID.' });
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      return res.status(400).json({ error: 'quantity must be a non-negative integer.' });
    }

    if (quantity === 0) {
      const removed = removeFromCart(id);
      if (!removed) {
        return res.status(404).json({ error: `Cart item with id ${id} not found.` });
      }
      return res.json({
        message: `Removed "${removed.title}" from cart.`,
        removed,
        items: getCart(),
        summary: getCartSummary(),
      });
    }

    const item = updateCartItemQuantity(id, quantity);
    res.json({
      message: `Updated "${item.title}" quantity to ${item.quantity}.`,
      item,
      items: getCart(),
      summary: getCartSummary(),
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /cart/:id - Delete item
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid cart item ID.' });
  }

  const removed = removeFromCart(id);
  if (!removed) {
    return res.status(404).json({ error: `Cart item with id ${id} not found.` });
  }

  res.json({
    message: `Removed "${removed.title}" from cart.`,
    removed,
    items: getCart(),
    summary: getCartSummary(),
  });
});

// DELETE /cart (and /cart/) - Delete entire cart
router.delete('/', (req, res) => {
  const removedCount = clearCart();
  res.json({
    message: 'Cart cleared.',
    removedCount,
    items: getCart(),
    summary: getCartSummary(),
  });
});

export default router;
