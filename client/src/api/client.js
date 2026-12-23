// All API requests go strictly to the Express backend.
// In development, Vite proxies /products and /cart to http://localhost:5000.
// For production builds hosted separately, set VITE_API_BASE_URL (e.g. http://localhost:5000).
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const message = data?.error || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export function fetchProducts({ limit = 30, skip = 0 } = {}) {
  return request(`/products?limit=${encodeURIComponent(limit)}&skip=${encodeURIComponent(skip)}`);
}

export function fetchProductById(id) {
  return request(`/products/${encodeURIComponent(id)}`);
}

export function searchProducts(query, { limit = 30, skip = 0 } = {}) {
  return request(
    `/products/search?q=${encodeURIComponent(query)}&limit=${encodeURIComponent(limit)}&skip=${encodeURIComponent(skip)}`
  );
}

export function fetchCart() {
  return request('/cart');
}

export function fetchCartSummary() {
  return request('/cart/summary');
}

export function addItemToCart(productId, quantity = 1) {
  return request('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItem(id, quantity) {
  return request(`/cart/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export function deleteCartItem(id) {
  return request(`/cart/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function deleteAllCartItems() {
  return request('/cart/', {
    method: 'DELETE',
  });
}
