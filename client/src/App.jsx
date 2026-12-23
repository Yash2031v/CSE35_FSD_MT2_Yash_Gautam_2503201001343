import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addItemToCart,
  deleteAllCartItems,
  deleteCartItem,
  fetchCart,
  fetchCartSummary,
  fetchProducts,
  searchProducts,
  updateCartItem,
} from './api/client.js';
import Header from './components/Header.jsx';
import FeaturedSpotlight from './components/FeaturedSpotlight.jsx';
import CategoryFilter from './components/CategoryFilter.jsx';
import ProductGrid from './components/ProductGrid.jsx';
import ProductModal from './components/ProductModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Toast from './components/Toast.jsx';
import { getDiscountedPrice } from './utils/format.js';

const PAGE_SIZE = 30;

const EMPTY_SUMMARY = {
  itemCount: 0,
  totalQuantity: 0,
  subtotal: 0,
  totalDiscount: 0,
  discountedSubtotal: 0,
  shipping: 0,
  freeShippingThreshold: 100,
  amountToFreeShipping: 100,
  grandTotal: 0,
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [productsError, setProductsError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(EMPTY_SUMMARY);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [busyProductId, setBusyProductId] = useState(null);
  const [isClearingCart, setIsClearingCart] = useState(false);

  const [selectedProductId, setSelectedProductId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const syncCart = useCallback(async () => {
    try {
      const [cartData, summaryData] = await Promise.all([
        fetchCart(),
        fetchCartSummary(),
      ]);
      setCartItems(cartData.items || []);
      setCartSummary(summaryData || EMPTY_SUMMARY);
    } catch (err) {
      showToast(err.message || 'Unable to load shopping bag.', 'error');
    }
  }, [showToast]);

  const loadProducts = useCallback(
    async (query = '', skip = 0, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else if (query) {
        setIsSearching(true);
      } else {
        setLoadingProducts(true);
      }
      setProductsError('');

      try {
        const data = query
          ? await searchProducts(query, { limit: PAGE_SIZE, skip })
          : await fetchProducts({ limit: PAGE_SIZE, skip });

        const nextProducts = data.products || [];
        setProducts((prev) => (append ? [...prev, ...nextProducts] : nextProducts));
        setTotalProducts(data.total ?? nextProducts.length);
      } catch (err) {
        if (!append) {
          setProductsError(
            err.message || 'Make sure the Express server is running on port 5000.'
          );
        } else {
          showToast(err.message || 'Failed to load more lots.', 'error');
        }
      } finally {
        setLoadingProducts(false);
        setLoadingMore(false);
        setIsSearching(false);
      }
    },
    [showToast]
  );

  // Initial load from Express backend
  useEffect(() => {
    loadProducts('', 0, false);
    syncCart();
  }, [loadProducts, syncCart]);

  // Debounced search against GET /products/search?q=...
  const isFirstSearchEffect = useRef(true);
  useEffect(() => {
    if (isFirstSearchEffect.current) {
      isFirstSearchEffect.current = false;
      return;
    }

    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setActiveSearch(trimmed);
      setActiveCategory('all');
      loadProducts(trimmed, 0, false);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, loadProducts]);

  const handleAddToCart = useCallback(
    async (productId, quantity = 1) => {
      setBusyProductId(productId);
      try {
        const result = await addItemToCart(productId, quantity);
        setCartItems(result.items || []);
        const summaryData = await fetchCartSummary();
        setCartSummary(summaryData);
        showToast(result.message || 'Added to bag.');
        return true;
      } catch (err) {
        showToast(err.message || 'Could not add item to bag.', 'error');
        return false;
      } finally {
        setBusyProductId(null);
      }
    },
    [showToast]
  );

  const handleUpdateQuantity = useCallback(
    async (productId, nextQuantity) => {
      setBusyProductId(productId);
      try {
        const result =
          nextQuantity <= 0
            ? await deleteCartItem(productId)
            : await updateCartItem(productId, nextQuantity);
        setCartItems(result.items || []);
        const summaryData = await fetchCartSummary();
        setCartSummary(summaryData);
        if (nextQuantity <= 0) {
          showToast(result.message || 'Removed from bag.', 'info');
        }
      } catch (err) {
        showToast(err.message || 'Could not update quantity.', 'error');
      } finally {
        setBusyProductId(null);
      }
    },
    [showToast]
  );

  const handleRemoveItem = useCallback(
    async (productId) => {
      setBusyProductId(productId);
      try {
        const result = await deleteCartItem(productId);
        setCartItems(result.items || []);
        const summaryData = await fetchCartSummary();
        setCartSummary(summaryData);
        showToast(result.message || 'Removed from bag.', 'info');
      } catch (err) {
        showToast(err.message || 'Could not remove item.', 'error');
      } finally {
        setBusyProductId(null);
      }
    },
    [showToast]
  );

  const handleClearCart = useCallback(async () => {
    setIsClearingCart(true);
    try {
      const result = await deleteAllCartItems();
      setCartItems(result.items || []);
      setCartSummary(result.summary || EMPTY_SUMMARY);
      showToast('Bag emptied.', 'info');
    } catch (err) {
      showToast(err.message || 'Could not empty bag.', 'error');
    } finally {
      setIsClearingCart(false);
    }
  }, [showToast]);

  const handleCheckout = useCallback(() => {
    showToast(
      `Order confirmed · ${cartSummary.totalQuantity} pcs · $${cartSummary.grandTotal.toFixed(2)}`
    );
    handleClearCart();
    setIsCartOpen(false);
  }, [cartSummary, handleClearCart, showToast]);

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setActiveSearch('');
    setActiveCategory('all');
    setSortBy('featured');
  }, []);

  const cartMap = useMemo(() => {
    const map = new Map();
    cartItems.forEach((item) => map.set(item.id, item.quantity));
    return map;
  }, [cartItems]);

  const categories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [products]);

  const visibleProducts = useMemo(() => {
    const filtered =
      activeCategory === 'all'
        ? products
        : products.filter((p) => p.category === activeCategory);

    const sorted = [...filtered];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort(
          (a, b) =>
            getDiscountedPrice(a.price, a.discountPercentage) -
            getDiscountedPrice(b.price, b.discountPercentage)
        );
        break;
      case 'price-desc':
        sorted.sort(
          (a, b) =>
            getDiscountedPrice(b.price, b.discountPercentage) -
            getDiscountedPrice(a.price, a.discountPercentage)
        );
        break;
      case 'rating-desc':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount-desc':
        sorted.sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
        break;
      default:
        break;
    }
    return sorted;
  }, [products, activeCategory, sortBy]);

  const canLoadMore = products.length < totalProducts && !loadingProducts && !productsError;
  const selectedProductCartQty = selectedProductId ? cartMap.get(selectedProductId) || 0 : 0;

  return (
    <div className="site">
      <Header
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        onSearchClear={() => setSearchInput('')}
        isSearching={isSearching}
        cartCount={cartSummary.totalQuantity}
        onOpenCart={() => setIsCartOpen(true)}
        onLogoClick={handleResetFilters}
      />

      <main>
        <section className="editorial-hero">
          <div className="container editorial-hero__grid">
            <div className="editorial-hero__copy">
              <div className="editorial-hero__issue">
                <span className="sticker sticker--acid">THE EVERYDAY EDIT</span>
                <span>HOME, BEAUTY &amp; EVERYDAY FINDS</span>
              </div>

              <h1 className="editorial-hero__title">
                Good things,
                <br />
                for <em>everyday.</em>
              </h1>

              <p className="editorial-hero__lead">
                A considered mix of home, beauty, tech and everyday essentials. Browse the collection, find your thing, and add it to your bag.
              </p>

              <div className="editorial-hero__stats">
                <div>
                  <strong>{totalProducts || '—'}</strong>
                  <span>THINGS TO FIND</span>
                </div>
                <div>
                  <strong>{categories.length || '—'}</strong>
                  <span>DEPARTMENTS</span>
                </div>
                <div>
                  <strong>$100</strong>
                  <span>FREE SHIPPING</span>
                </div>
              </div>

              {cartSummary.totalQuantity > 0 && (
                <button
                  type="button"
                  className="open-slip-banner"
                  onClick={() => setIsCartOpen(true)}
                >
                  <span>
                    YOUR BAG · {String(cartSummary.totalQuantity).padStart(2, '0')} ITEMS
                  </span>
                  <strong>${cartSummary.grandTotal.toFixed(2)} →</strong>
                </button>
              )}
            </div>

            <FeaturedSpotlight
              products={products}
              busyProductId={busyProductId}
              onAddToCart={handleAddToCart}
              onViewDetails={setSelectedProductId}
            />
          </div>
        </section>

        <section className="catalog-section" id="catalog">
          <div className="container">
            <CategoryFilter
              categories={categories}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              sortBy={sortBy}
              onSortChange={setSortBy}
              resultCount={visibleProducts.length}
              searchQuery={activeSearch}
            />

            <ProductGrid
              products={visibleProducts}
              loading={loadingProducts}
              error={productsError}
              cartMap={cartMap}
              busyProductId={busyProductId}
              onAddToCart={handleAddToCart}
              onUpdateQuantity={handleUpdateQuantity}
              onViewDetails={setSelectedProductId}
              onRetry={() => loadProducts(activeSearch, 0, false)}
              onResetFilters={handleResetFilters}
            />

            {canLoadMore && (
              <div className="load-more">
                <button
                  type="button"
                  className="btn btn--ink btn--lg"
                  disabled={loadingMore}
                  onClick={() => loadProducts(activeSearch, products.length, true)}
                >
                  {loadingMore
                    ? 'LOADING MORE…'
                    : `LOAD MORE (+${totalProducts - products.length}) →`}
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="colophon">
        <div className="container colophon__inner">
          <div>
            <span className="colophon__brand">
              ODD<em>/</em>LOT®
            </span>
            <p>Good things for everyday living.</p>
          </div>
          <div className="colophon__meta">
            <span>HOME, BEAUTY &amp; EVERYDAY GOODS</span>
            <span>·</span>
            <span>FREE SHIPPING OVER $100</span>
          </div>
        </div>
      </footer>

      {selectedProductId !== null && (
        <ProductModal
          productId={selectedProductId}
          cartQuantity={selectedProductCartQty}
          busyProductId={busyProductId}
          onAddToCart={handleAddToCart}
          onClose={() => setSelectedProductId(null)}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        summary={cartSummary}
        busyProductId={busyProductId}
        isClearing={isClearingCart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
