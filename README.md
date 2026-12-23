# ShopCart — Responsive Shopping Cart (React + Express + DummyJSON)

A full-stack, responsive shopping cart application built from scratch with a **React (Vite)** frontend and an **Express** backend. All product data is fetched from [DummyJSON](https://dummyjson.com/products) **exclusively by the Express server** — the React app communicates **only** with Express.

---

## Architecture Overview

```text
React Frontend (Vite :5173)  ──▶  Express Backend (:5000)  ──▶  https://dummyjson.com/products
                                       │
                                       └── In-Memory Cart Store + 60s Product Cache
```

### Folder Structure

```text
MT2/
├── package.json                    # Convenience scripts to run server & client
├── README.md                       # Step-by-step guide (this file)
├── server/
│   ├── package.json
│   └── src/
│       ├── index.js                # Express app entry point, CORS, JSON parser, error handler
│       ├── routes/
│       │   ├── products.js         # GET /products, /products/search, /products/:id
│       │   └── cart.js             # GET/POST/PUT/DELETE /cart, GET /cart/summary
│       ├── services/
│       │   └── productService.js   # DummyJSON fetch client with 60s in-memory TTL cache
│       └── store/
│           └── cartStore.js        # In-memory cart Map, stock validation & summary math
└── client/
    ├── package.json
    ├── index.html
    ├── vite.config.js              # Dev proxy forwarding /products and /cart -> :5000
    └── src/
        ├── main.jsx                # React root entry point
        ├── App.jsx                 # State orchestration & API wiring
        ├── index.css               # Design tokens, layout, animations & responsive rules
        ├── api/
        │   └── client.js           # All HTTP calls strictly targeting Express backend
        ├── utils/
        │   └── format.js           # Currency, discount price & category label helpers
        └── components/
            ├── Header.jsx          # Sticky navbar with brand, SearchBar & cart badge
            ├── SearchBar.jsx       # Accessible debounced search input
            ├── CategoryFilter.jsx  # Category pills, result count & sort dropdown
            ├── ProductGrid.jsx     # Responsive grid with skeletons, empty & error states
            ├── ProductCard.jsx     # Card with image, discount badge, rating & Add/Stepper
            ├── ProductModal.jsx    # Detail modal (GET /products/:id) with gallery & reviews
            ├── CartDrawer.jsx      # Slide-over cart panel
            ├── CartItem.jsx        # Cart line item with qty controls & remove action
            ├── CartSummary.jsx     # Shipping progress bar, subtotal, discount & grand total
            └── Toast.jsx           # Floating status notification pill
```

---

## Backend API Endpoints

| Method   | Endpoint                    | Description                                               |
| -------- | --------------------------- | --------------------------------------------------------- |
| `GET`    | `/products`                 | Get all products (supports `?limit=30&skip=0`)            |
| `GET`    | `/products/search?q=phone`  | Search products via DummyJSON                             |
| `GET`    | `/products/:id`             | Get a single product by ID                                |
| `POST`   | `/cart`                     | Add item (`{ "productId": 1, "quantity": 2 }`)            |
| `GET`    | `/cart`                     | Show all cart items and summary                           |
| `PUT`    | `/cart/:id`                 | Update item quantity (`{ "quantity": 3 }`, `0` removes)   |
| `DELETE` | `/cart/:id`                 | Delete a single item from the cart                        |
| `DELETE` | `/cart/`                    | Delete (clear) the entire cart                            |
| `GET`    | `/cart/summary`             | Get totals, discount savings, shipping & grand total      |

> **Important Express detail:** `GET /products/search` is registered **before** `GET /products/:id` so Express does not interpret `"search"` as a product `:id`.

---

## Step-by-Step Build & Run Process

### Step 1: Set up the Express Backend
1. Initialize `server/package.json` with `"type": "module"` and install `express` and `cors`.
2. Create `server/src/services/productService.js` to fetch products from `https://dummyjson.com/products` using Node's native `fetch`, with a 60-second in-memory cache.
3. Create `server/src/store/cartStore.js` to manage cart items in a `Map`, validate stock limits, calculate discounted unit prices, and compute the cart summary (free shipping over `$100`, otherwise `$9.99`).
4. Create route handlers in `server/src/routes/products.js` and `server/src/routes/cart.js`. Notice `POST /cart` fetches authoritative product info from DummyJSON on the server side so the client cannot spoof prices.
5. Wire everything together in `server/src/index.js` with `cors()`, `express.json()`, a `/health` check, a 404 handler, and centralized error handling.

### Step 2: Set up the React Frontend (Vite)
1. Initialize `client/package.json` with `react`, `react-dom`, `vite`, and `@vitejs/plugin-react`.
2. Configure `client/vite.config.js` to proxy `/products` and `/cart` to `http://localhost:5000` so React calls `/products` and `/cart` directly through the Express backend.
3. Create `client/src/api/client.js` containing helpers for every required backend endpoint (`fetchProducts`, `fetchProductById`, `searchProducts`, `fetchCart`, `fetchCartSummary`, `addItemToCart`, `updateCartItem`, `deleteCartItem`, `deleteAllCartItems`).

### Step 3: Build Modular React Components
Add each UI piece in `client/src/components/`:
- `Header` & `SearchBar` — sticky header with live debounced search (`GET /products/search?q=...`) and cart item count badge.
- `CategoryFilter` — dynamic category pills and client-side sort dropdown.
- `ProductGrid` & `ProductCard` — responsive CSS Grid with loading skeletons, discount/stock badges, quick-view trigger, and inline quantity stepper once added.
- `ProductModal` — fetches full product details from `GET /products/:id`, with image switcher, specs, warranty, shipping, reviews, and quantity selector.
- `CartDrawer`, `CartItem`, `CartSummary` — slide-over cart connected to `GET /cart`, `GET /cart/summary`, `PUT /cart/:id`, `DELETE /cart/:id`, and `DELETE /cart/`.
- `Toast` — transient confirmation/error notifications.

### Step 4: Install & Run Locally

Open two terminals in the project root (`d:\MT2`):

**Terminal 1 — Start Express backend (port 5000):**
```bash
cd server
npm install
npm run dev
```

**Terminal 2 — Start React frontend (port 5173):**
```bash
cd client
npm install
npm run dev
```

Then open **http://localhost:5173** in your browser.

> For a production build hosted on a separate origin from Express, set `VITE_API_BASE_URL=http://localhost:5000` (or your deployed API URL) before running `npm run build` in `client/`.

### Quick API Test (Optional)

```bash
curl http://localhost:5000/products?limit=2
curl "http://localhost:5000/products/search?q=phone"
curl http://localhost:5000/products/1
curl -X POST http://localhost:5000/cart -H "Content-Type: application/json" -d '{"productId":1,"quantity":2}'
curl http://localhost:5000/cart
curl http://localhost:5000/cart/summary
curl -X PUT http://localhost:5000/cart/1 -H "Content-Type: application/json" -d '{"quantity":3}'
curl -X DELETE http://localhost:5000/cart/1
curl -X DELETE http://localhost:5000/cart/
```

---

## Notes & Production Considerations
- The cart store is **in-memory** for simplicity (resets when the Express server restarts). Swap `server/src/store/cartStore.js` with MongoDB, PostgreSQL, or Redis for persistence across restarts and per-user sessions.
- Node.js 18+ (built-in `fetch`) is required for `server/`.
