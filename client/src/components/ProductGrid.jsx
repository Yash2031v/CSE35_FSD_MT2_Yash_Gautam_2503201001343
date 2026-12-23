import ProductCard from './ProductCard.jsx';

function SkeletonSpecimen() {
  return (
    <div className="specimen specimen--skeleton" aria-hidden="true">
      <div className="specimen__header">
        <span className="skeleton skeleton--xs" />
        <span className="skeleton skeleton--xs" />
      </div>
      <div className="specimen__media skeleton skeleton--flat" />
      <div className="specimen__body">
        <div className="skeleton skeleton--line skeleton--short" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line skeleton--medium" />
      </div>
      <div className="specimen__footer">
        <span className="skeleton skeleton--price" />
        <span className="skeleton skeleton--btn" />
      </div>
    </div>
  );
}

export default function ProductGrid({
  products,
  loading,
  error,
  cartMap,
  busyProductId,
  onAddToCart,
  onUpdateQuantity,
  onViewDetails,
  onRetry,
  onResetFilters,
}) {
  if (loading) {
    return (
      <div className="catalog-grid" aria-busy="true" aria-label="Loading catalog">
        {Array.from({ length: 8 }).map((_, idx) => (
          <SkeletonSpecimen key={idx} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="notice-box notice-box--error" role="alert">
        <span className="notice-box__tag">A QUICK CHECK</span>
        <h3>Could not reach the Express server.</h3>
        <p>{error}</p>
        <button type="button" className="btn btn--ink" onClick={onRetry}>
          TRY AGAIN →
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="notice-box">
        <span className="notice-box__tag">NO MATCHES</span>
        <h3>Nothing matched that query.</h3>
        <p>Try another search, or browse everything in the shop.</p>
        <button type="button" className="btn btn--ink" onClick={onResetFilters}>
          SHOP EVERYTHING →
        </button>
      </div>
    );
  }

  return (
    <div className="catalog-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          cartQuantity={cartMap.get(product.id) || 0}
          isBusy={busyProductId === product.id}
          onAddToCart={onAddToCart}
          onUpdateQuantity={onUpdateQuantity}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
}
