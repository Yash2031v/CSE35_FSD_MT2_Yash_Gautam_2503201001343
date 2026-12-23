import { formatCurrency } from '../utils/format.js';

export default function CartSummary({ summary, isClearing, onClearCart, onCheckout }) {
  const progress = Math.min(
    100,
    Math.round(((summary.discountedSubtotal || 0) / (summary.freeShippingThreshold || 100)) * 100)
  );
  const hasFreeShipping = summary.shipping === 0 && summary.itemCount > 0;

  return (
    <div className="receipt">
      <div className="receipt__perf" aria-hidden="true" />

      {summary.itemCount > 0 && (
        <div className="ship-meter">
          <div className="ship-meter__row">
            <span>
              {hasFreeShipping
                ? 'FREE SHIPPING UNLOCKED'
                : `${formatCurrency(summary.amountToFreeShipping)} AWAY FROM FREE SHIP`}
            </span>
            <span>{progress}%</span>
          </div>
          <div
            className="ship-meter__track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="ship-meter__fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <dl className="receipt__rows">
        <div className="receipt__row">
          <dt>ITEMS ({String(summary.totalQuantity).padStart(2, '0')})</dt>
          <dd>{formatCurrency(summary.subtotal)}</dd>
        </div>

        {summary.totalDiscount > 0 && (
          <div className="receipt__row receipt__row--save">
            <dt>DISCOUNT</dt>
            <dd>−{formatCurrency(summary.totalDiscount)}</dd>
          </div>
        )}

        <div className="receipt__row">
          <dt>SHIPPING</dt>
          <dd>{hasFreeShipping ? 'FREE' : formatCurrency(summary.shipping)}</dd>
        </div>

        <div className="receipt__divider" />

        <div className="receipt__row receipt__row--grand">
          <dt>TOTAL DUE</dt>
          <dd>{formatCurrency(summary.grandTotal)}</dd>
        </div>
      </dl>

      <div className="receipt__barcode" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="receipt__actions">
        <button
          type="button"
          className="btn btn--vermilion btn--lg btn--block"
          disabled={summary.itemCount === 0}
          onClick={onCheckout}
        >
          CHECKOUT · {formatCurrency(summary.grandTotal)} →
        </button>

        <button
          type="button"
          className="btn btn--link-danger btn--block"
          disabled={summary.itemCount === 0 || isClearing}
          onClick={onClearCart}
        >
          {isClearing ? 'CLEARING…' : 'EMPTY BAG'}
        </button>
      </div>
    </div>
  );
}
