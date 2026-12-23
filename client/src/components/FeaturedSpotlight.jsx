import { useMemo, useState } from 'react';
import { formatCategory, formatCurrency, getDiscountedPrice } from '../utils/format.js';

export default function FeaturedSpotlight({
  products,
  busyProductId,
  onAddToCart,
  onViewDetails,
}) {
  const picks = useMemo(() => {
    if (!products?.length) return [];
    const sorted = [...products]
      .filter((p) => p.stock > 0 && p.thumbnail)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return sorted.slice(0, 6);
  }, [products]);

  const [index, setIndex] = useState(0);

  if (picks.length === 0) {
    return (
      <div className="spotlight spotlight--placeholder">
        <div className="spotlight__top">
          <span>A CLOSER LOOK</span>
          <span>COMING RIGHT UP…</span>
        </div>
        <div className="spotlight__stage skeleton" />
      </div>
    );
  }

  const safeIndex = index % picks.length;
  const pick = picks[safeIndex];
  const discounted = getDiscountedPrice(pick.price, pick.discountPercentage);
  const isBusy = busyProductId === pick.id;

  return (
    <aside className="spotlight" aria-label="Featured catalog pick">
      <div className="spotlight__top">
        <span>
          A CLOSER LOOK · {String(safeIndex + 1).padStart(2, '0')} OF {String(picks.length).padStart(2, '0')}
        </span>
        <button
          type="button"
          className="spotlight__next"
          onClick={() => setIndex((i) => (i + 1) % picks.length)}
        >
          ANOTHER FIND →
        </button>
      </div>

      <div
        className="spotlight__stage"
        onClick={() => onViewDetails(pick.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onViewDetails(pick.id);
          }
        }}
      >
        <img
          key={pick.id}
          src={pick.images?.[0] || pick.thumbnail}
          alt={pick.title}
          className="spotlight__img"
        />
        {pick.discountPercentage >= 1 && (
          <span className="sticker sticker--acid spotlight__sticker">
            −{Math.round(pick.discountPercentage)}%
          </span>
        )}
      </div>

      <div className="spotlight__meta">
        <div>
          <p className="spotlight__cat">
            {pick.brand ? `${pick.brand} · ` : ''}
            {formatCategory(pick.category)}
          </p>
          <h2 className="spotlight__title">
            <button
              type="button"
              className="link-reset"
              onClick={() => onViewDetails(pick.id)}
            >
              {pick.title}
            </button>
          </h2>
        </div>

        <div className="spotlight__buy">
          <div className="spotlight__price">
            <strong>{formatCurrency(discounted)}</strong>
            {pick.discountPercentage >= 1 && <span>{formatCurrency(pick.price)}</span>}
          </div>
          <button
            type="button"
            className="btn btn--vermilion btn--sm"
            disabled={isBusy}
            onClick={() => onAddToCart(pick.id, 1)}
          >
            {isBusy ? 'ADDING…' : 'ADD TO BAG'}
          </button>
        </div>
      </div>
    </aside>
  );
}
