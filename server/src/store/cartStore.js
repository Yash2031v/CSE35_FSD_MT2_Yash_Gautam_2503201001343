// In-memory cart storage keyed by productId
const cartItems = new Map();

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getDiscountedUnitPrice(price, discountPercentage = 0) {
  const discount = (price * discountPercentage) / 100;
  return roundCurrency(Math.max(0, price - discount));
}

function serializeCartItem(item) {
  const discountedPrice = getDiscountedUnitPrice(item.price, item.discountPercentage);
  const lineSubtotal = roundCurrency(item.price * item.quantity);
  const lineTotal = roundCurrency(discountedPrice * item.quantity);
  const lineDiscount = roundCurrency(lineSubtotal - lineTotal);

  return {
    id: item.id,
    title: item.title,
    brand: item.brand || null,
    category: item.category,
    thumbnail: item.thumbnail,
    price: item.price,
    discountPercentage: item.discountPercentage || 0,
    discountedPrice,
    stock: item.stock,
    quantity: item.quantity,
    lineSubtotal,
    lineDiscount,
    lineTotal,
  };
}

export function getCart() {
  return Array.from(cartItems.values()).map(serializeCartItem);
}

export function getCartItem(productId) {
  const item = cartItems.get(productId);
  return item ? serializeCartItem(item) : null;
}

export function addToCart(product, quantity = 1) {
  const existing = cartItems.get(product.id);
  const nextQuantity = (existing ? existing.quantity : 0) + quantity;

  if (typeof product.stock === 'number' && nextQuantity > product.stock) {
    const error = new Error(
      `Only ${product.stock} unit(s) of "${product.title}" are in stock.`
    );
    error.status = 400;
    throw error;
  }

  const record = {
    id: product.id,
    title: product.title,
    brand: product.brand || null,
    category: product.category,
    thumbnail: product.thumbnail,
    price: Number(product.price),
    discountPercentage: Number(product.discountPercentage) || 0,
    stock: product.stock,
    quantity: nextQuantity,
  };

  cartItems.set(product.id, record);
  return serializeCartItem(record);
}

export function updateCartItemQuantity(productId, quantity) {
  const existing = cartItems.get(productId);
  if (!existing) {
    const error = new Error(`Cart item with id ${productId} not found.`);
    error.status = 404;
    throw error;
  }

  if (typeof existing.stock === 'number' && quantity > existing.stock) {
    const error = new Error(
      `Only ${existing.stock} unit(s) of "${existing.title}" are in stock.`
    );
    error.status = 400;
    throw error;
  }

  existing.quantity = quantity;
  cartItems.set(productId, existing);
  return serializeCartItem(existing);
}

export function removeFromCart(productId) {
  const existing = cartItems.get(productId);
  if (!existing) {
    return null;
  }
  cartItems.delete(productId);
  return serializeCartItem(existing);
}

export function clearCart() {
  const removedCount = cartItems.size;
  cartItems.clear();
  return removedCount;
}

export function getCartSummary() {
  const items = getCart();
  const itemCount = items.length;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundCurrency(items.reduce((sum, item) => sum + item.lineSubtotal, 0));
  const totalDiscount = roundCurrency(items.reduce((sum, item) => sum + item.lineDiscount, 0));
  const discountedSubtotal = roundCurrency(subtotal - totalDiscount);

  // Free shipping on orders over $100, otherwise $9.99 (when cart is not empty)
  const FREE_SHIPPING_THRESHOLD = 100;
  const shipping =
    itemCount === 0 ? 0 : discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 9.99;

  const grandTotal = roundCurrency(discountedSubtotal + shipping);

  return {
    itemCount,
    totalQuantity,
    subtotal,
    totalDiscount,
    discountedSubtotal,
    shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountToFreeShipping:
      itemCount === 0
        ? FREE_SHIPPING_THRESHOLD
        : roundCurrency(Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal)),
    grandTotal,
  };
}
