import SearchBar from './SearchBar.jsx';

const TICKER_ITEMS = [
  'FREE SHIPPING OVER $100',
  'A CONSIDERED MIX OF HOME & EVERYDAY',
  'FIND SOMETHING YOU LOVE',
  'GOOD THINGS, FOUND HERE',
];

export default function Header({
  searchQuery,
  onSearchChange,
  onSearchClear,
  isSearching,
  cartCount,
  onOpenCart,
  onLogoClick,
}) {
  return (
    <>
      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={idx} className="ticker__item">
              <span className="ticker__dot" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <header className="masthead">
        <div className="container masthead__inner">
          <button
            type="button"
            className="wordmark"
            onClick={onLogoClick}
            aria-label="ODD/LOT home"
          >
            <span className="wordmark__main">
              ODD<em>/</em>LOT<sup className="wordmark__reg">®</sup>
            </span>
            <span className="wordmark__sub">A SHOP FOR EVERYDAY</span>
          </button>

          <div className="masthead__search">
            <SearchBar
              value={searchQuery}
              onChange={onSearchChange}
              onClear={onSearchClear}
              isSearching={isSearching}
            />
          </div>

          <button
            type="button"
            className="bag-ticket"
            onClick={onOpenCart}
            aria-label={`Open bag with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
          >
            <span className="bag-ticket__label">BAG</span>
            <span className={`bag-ticket__count ${cartCount > 0 ? 'has-items' : ''}`}>
              {String(cartCount).padStart(2, '0')}
            </span>
          </button>
        </div>
      </header>
    </>
  );
}
