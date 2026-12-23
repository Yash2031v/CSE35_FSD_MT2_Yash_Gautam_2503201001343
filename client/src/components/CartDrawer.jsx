import { useEffect } from 'react';
import CartItem from './CartItem.jsx';
import CartSummary from './CartSummary.jsx';

export default function CartDrawer({
  isOpen,
  items,
  summary,
  busyProductId,
  isClearing,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Your bag"
    >
      <aside className="bag-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="bag-drawer__header">
          <div>
            <span className="bag-drawer__slip">YOUR BAG · {String(summary.totalQuantity).padStart(2, '0')} ITEMS</span>
            <h2>Your Bag</h2>
          </div>
          <button
            type="button"
            className="sheet__close"
            onClick={onClose}
            aria-label="Close bag"
          >
            CLOSE ×
          </button>
        </div>

        <div className="bag-drawer__body">
          {items.length === 0 ? (
            <div className="empty-bag">
              <div className="empty-bag__stamp">EMPTY</div>
              <h3>Nothing in your bag yet.</h3>
              <p>There’s plenty to discover. Have a look around and find something you love.</p>
              <button type="button" className="btn btn--ink" onClick={onClose}>
                BROWSE THE SHOP →
              </button>
            </div>
          ) : (
            <ul className="slip-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  isBusy={busyProductId === item.id || isClearing}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                />
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <CartSummary
            summary={summary}
            isClearing={isClearing}
            onClearCart={onClearCart}
            onCheckout={onCheckout}
          />
        )}
      </aside>
    </div>
  );
}
