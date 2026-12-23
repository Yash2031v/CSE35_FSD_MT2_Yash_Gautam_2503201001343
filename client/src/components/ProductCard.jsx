import { formatCategory, formatCurrency, getDiscountedPrice } from '../utils/format.js';

export default function ProductCard({
  product,
  cartQuantity,
  isBusy,
  onAddToCart,
  onUpdateQuantity,
  onViewDetails,
}) {
  const discountedPrice = getDiscountedPrice(product.price, product.discountPercentage);
  const hasDiscount = product.discountPercentage >= 1;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 10;

  return (
    <article className={`specimen ${cartQuantity > 0 ? 'specimen--in-bag' : ''}`}>
      <div className="specimen__header">
        <span className="specimen__id">NO. {String(product.id).padStart(3, '0')}</span>
        <span className="specimen__rating" title={`${product.rating} out of 5`}>
          ★ {Number(product.rating).toFixed(1)}
        </span>
      </div>

      <div
        className="specimen__media"
        onClick={() => onViewDetails(product.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onViewDetails(product.id);
          }
        }}
        aria-label={`Inspect ${product.title}`}
      >
        <img
          src={product.thumbnail || product.images?.[0]}
          alt={product.title}
          loading="lazy"
          className="specimen__img"
        />

        {hasDiscount && (
          <span className="sticker sticker--acid specimen__discount">
            −{Math.round(product.discountPercentage)}%
          </span>
        )}

        {isOutOfStock && <span className="sticker sticker--ink specimen__stock">SOLD OUT</span>}
        {isLowStock && (
          <span className="sticker sticker--paper specimen__stock">
            {product.stock} LEFT
          </span>
        )}

        <span className="specimen__inspect">QUICK VIEW ↗</span>
      </div>

      <div className="specimen__body">
        <p className="specimen__dept">
          {product.brand ? `${product.brand} / ` : ''}
          {formatCategory(product.category)}
        </p>

        <h3 className="specimen__title">
          <button
            type="button"
            className="link-reset"
            onClick={() => onViewDetails(product.id)}
          >
            {product.title}
          </button>
        </h3>

        <p className="specimen__desc">{product.description}</p>
      </div>

      <div className="specimen__footer">
        <div className="specimen__price">
          <span className="specimen__price-now">{formatCurrency(discountedPrice)}</span>
          {hasDiscount && (
            <span className="specimen__price-was">{formatCurrency(product.price)}</span>
          )}
        </div>

        {cartQuantity > 0 ? (
          <div className="stepper stepper--dark" aria-label={`Quantity for ${product.title}`}>
            <button
              type="button"
              className="stepper__btn"
              disabled={isBusy}
              onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="stepper__val">{cartQuantity}</span>
            <button
              type="button"
              className="stepper__btn"
              disabled={isBusy || cartQuantity >= product.stock}
              onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="specimen__add"
            disabled={isOutOfStock || isBusy}
            onClick={() => onAddToCart(product.id, 1)}
          >
            {isBusy ? 'ADDING…' : isOutOfStock ? 'SOLD OUT' : 'ADD'}
          </button>
        )}
      </div>
    </article>
  );
}
