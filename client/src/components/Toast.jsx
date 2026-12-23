export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div
      className={`toast-stamp toast-stamp--${toast.type || 'info'}`}
      role={toast.type === 'error' ? 'alert' : 'status'}
      aria-live="polite"
    >
      <span className="toast-stamp__dot" aria-hidden="true" />
      <span className="toast-stamp__msg">{toast.message}</span>
      <button
        type="button"
        className="toast-stamp__close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}
