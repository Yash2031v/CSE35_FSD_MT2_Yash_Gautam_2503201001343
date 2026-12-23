import { useEffect, useState } from 'react';
import { fetchProductById } from '../api/client.js';
import { formatCategory, formatCurrency, getDiscountedPrice } from '../utils/format.js';

export default function ProductModal({
  productId,
  cartQuantity,
  busyProductId,
  onAddToCart,
  onClose,
}) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    setQuantity(1);

    fetchProductById(productId)
      .then((data) => {
        if (ignore) return;
        setProduct(data);
        setActiveImage(data.images?.[0] || data.thumbnail || '');
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.message || 'Unable to load product details.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [productId]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const maxAddable = product ? Math.max(0, product.stock - cartQuantity) : 0;
  const isBusy = product && busyProductId === product.id;

  return (
    <div
      className="backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
    >
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__topbar">
          <span className="sheet__plate">
            PRODUCT DETAILS · {String(productId).padStart(3, '0')}
            {product?.sku ? ` · ${product.sku}` : ''}
          </span>
          <button
            type="button"
            className="sheet__close"
            onClick={onClose}
            aria-label="Close specification sheet"
          >
            CLOSE [ESC]
          </button>
        </div>

        {loading && (
          <div className="sheet__state">
            <span className="mono-loader" />
            <p>LOADING PRODUCT DETAILS…</p>
          </div>
        )}

        {!loading && error && (
          <div className="sheet__state">
            <h3>Could not load lot</h3>
            <p>{error}</p>
            <button type="button" className="btn btn--ink" onClick={onClose}>
              BACK TO CATALOG
            </button>
          </div>
        )}

        {!loading && !error && product && (
          <div className="sheet__grid">
            <div className="sheet__visuals">
              <div className="sheet__frame">
                <img src={activeImage || product.thumbnail} alt={product.title} />
                {product.discountPercentage >= 1 && (
                  <span className="sticker sticker--acid sheet__sticker">
                    −{Math.round(product.discountPercentage)}% OFF
                  </span>
                )}
              </div>

              {product.images?.length > 1 && (
                <div className="contact-sheet">
                  {product.images.map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      className={`contact-sheet__cell ${activeImage === img ? 'is-active' : ''}`}
                      onClick={() => setActiveImage(img)}
                      aria-label={`View photo ${idx + 1}`}
                    >
                      <img src={img} alt={`${product.title} angle ${idx + 1}`} />
                      <span>0{idx + 1}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="sheet__details">
              <div className="sheet__tags">
                <span className="tag">{formatCategory(product.category).toUpperCase()}</span>
                {product.brand && <span className="tag tag--outline">{product.brand.toUpperCase()}</span>}
                <span
                  className={`tag ${
                    product.stock > 10 ? 'tag--acid' : 'tag--vermilion'
                  }`}
                >
                  {product.stock > 0 ? `${product.stock} IN STOCK` : 'SOLD OUT'}
                </span>
              </div>

              <h2 className="sheet__title">{product.title}</h2>

              <div className="sheet__rating">
                <span>★ {Number(product.rating).toFixed(2)} / 5.0</span>
                <span className="sep">·</span>
                <span>{product.reviews?.length || 0} REVIEWS</span>
              </div>

              <div className="sheet__price-row">
                <span className="sheet__price-now">
                  {formatCurrency(getDiscountedPrice(product.price, product.discountPercentage))}
                </span>
                {product.discountPercentage >= 1 && (
                  <span className="sheet__price-was">{formatCurrency(product.price)}</span>
                )}
              </div>

              <p className="sheet__desc">{product.description}</p>

              <div className="sheet__buy">
                <div className="stepper" aria-label="Select quantity">
                  <button
                    type="button"
                    className="stepper__btn"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="stepper__val">{quantity}</span>
                  <button
                    type="button"
                    className="stepper__btn"
                    disabled={quantity >= Math.max(1, maxAddable)}
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, maxAddable), q + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn--vermilion btn--lg btn--grow"
                  disabled={maxAddable <= 0 || isBusy}
                  onClick={async () => {
                    const added = await onAddToCart(product.id, quantity);
                    if (added) onClose();
                  }}
                >
                  {isBusy
                    ? 'ADDING…'
                    : maxAddable <= 0
                    ? 'MAX STOCK IN BAG'
                    : `ADD ${quantity} TO BAG →`}
                </button>
              </div>
              {cartQuantity > 0 && (
                <p className="sheet__in-bag">CURRENTLY IN YOUR BAG: {cartQuantity}</p>
              )}

              <dl className="ledger">
                <div className="ledger__row">
                  <dt>SHIPPING</dt>
                  <dd>{product.shippingInformation || 'Standard'}</dd>
                </div>
                <div className="ledger__row">
                  <dt>WARRANTY</dt>
                  <dd>{product.warrantyInformation || 'N/A'}</dd>
                </div>
                <div className="ledger__row">
                  <dt>RETURNS</dt>
                  <dd>{product.returnPolicy || 'N/A'}</dd>
                </div>
                <div className="ledger__row">
                  <dt>MIN ORDER</dt>
                  <dd>{product.minimumOrderQuantity || 1} unit(s)</dd>
                </div>
              </dl>

              {product.reviews?.length > 0 && (
                <div className="clippings">
                  <h4>BUYER NOTES</h4>
                  <ul className="clippings__list">
                    {product.reviews.map((review, index) => (
                      <li
                        key={`${review.reviewerEmail || review.reviewerName}-${index}`}
                        className="clipping"
                      >
                        <div className="clipping__head">
                          <strong>{review.reviewerName}</strong>
                          <span>{'★'.repeat(review.rating)}{'☆'.repeat(Math.max(0, 5 - review.rating))}</span>
                        </div>
                        <p>“{review.comment}”</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
