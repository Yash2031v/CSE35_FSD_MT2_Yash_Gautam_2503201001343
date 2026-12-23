import { formatCurrency } from '../utils/format.js';

export default function CartItem({ item, isBusy, onUpdateQuantity, onRemove }) {
  return (
    <li className="slip-item">
      <div className="slip-item__thumb">
        <img src={item.thumbnail} alt={item.title} />
      </div>

      <div className="slip-item__info">
        <div className="slip-item__head">
          <div>
            <span className="slip-item__id">ITEM {String(item.id).padStart(3, '0')}</span>
            <h4 className="slip-item__title">{item.title}</h4>
          </div>
          <button
            type="button"
            className="slip-item__rmv"
            disabled={isBusy}
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.title} from bag`}
          >
            RMV ×
          </button>
        </div>

        <p className="slip-item__math">
          {item.quantity} × {formatCurrency(item.discountedPrice)}
          {item.discountPercentage >= 1 && (
            <span className="slip-item__was">{formatCurrency(item.price)}</span>
          )}
        </p>

        <div className="slip-item__foot">
          <div className="stepper stepper--sm">
            <button
              type="button"
              className="stepper__btn"
              disabled={isBusy}
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              −
            </button>
            <span className="stepper__val">{item.quantity}</span>
            <button
              type="button"
              className="stepper__btn"
              disabled={isBusy || item.quantity >= item.stock}
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>

          <span className="slip-item__total">{formatCurrency(item.lineTotal)}</span>
        </div>
      </div>
    </li>
  );
}
