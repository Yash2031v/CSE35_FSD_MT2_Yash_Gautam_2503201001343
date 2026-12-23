const DUMMYJSON_BASE_URL = process.env.DUMMYJSON_BASE_URL || 'https://dummyjson.com';
const CACHE_TTL_MS = 60 * 1000; // 1 minute in-memory cache

const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  cache.set(key, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error(`Upstream API error: ${response.status} ${response.statusText}`);
    error.status = response.status === 404 ? 404 : 502;
    throw error;
  }
  return response.json();
}

export async function getAllProducts({ limit = 30, skip = 0 } = {}) {
  const url = `${DUMMYJSON_BASE_URL}/products?limit=${encodeURIComponent(limit)}&skip=${encodeURIComponent(skip)}`;
  const cached = getCached(url);
  if (cached) return cached;

  const data = await fetchJson(url);
  setCached(url, data);
  return data;
}

export async function searchProducts(query, { limit = 30, skip = 0 } = {}) {
  const trimmed = query.trim();
  const url = `${DUMMYJSON_BASE_URL}/products/search?q=${encodeURIComponent(trimmed)}&limit=${encodeURIComponent(limit)}&skip=${encodeURIComponent(skip)}`;
  const cached = getCached(url);
  if (cached) return cached;

  const data = await fetchJson(url);
  setCached(url, data);
  return data;
}

export async function getProductById(id) {
  const url = `${DUMMYJSON_BASE_URL}/products/${encodeURIComponent(id)}`;
  const cached = getCached(url);
  if (cached) return cached;

  const data = await fetchJson(url);
  setCached(url, data);
  return data;
}
