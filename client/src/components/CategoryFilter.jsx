import { formatCategory } from '../utils/format.js';

export default function CategoryFilter({
  categories,
  activeCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  resultCount,
  searchQuery,
}) {
  return (
    <div className="index-bar">
      <div className="index-bar__tabs" role="tablist" aria-label="Filter by department">
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'all'}
          className={`index-tab ${activeCategory === 'all' ? 'is-active' : ''}`}
          onClick={() => onSelectCategory('all')}
        >
          <span className="index-tab__num">00</span>
          ALL
        </button>
        {categories.map((category, idx) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={activeCategory === category}
            className={`index-tab ${activeCategory === category ? 'is-active' : ''}`}
            onClick={() => onSelectCategory(category)}
          >
            <span className="index-tab__num">{String(idx + 1).padStart(2, '0')}</span>
            {formatCategory(category).toUpperCase()}
          </button>
        ))}
      </div>

      <div className="index-bar__controls">
        <span className="index-bar__count">
          {String(resultCount).padStart(2, '0')} {resultCount === 1 ? 'ITEM' : 'ITEMS'}
          {searchQuery ? ` · “${searchQuery}”` : ''}
        </span>

        <label className="sort-control">
          <span className="sort-control__label">ORDER</span>
          <select value={sortBy} onChange={(e) => onSortChange(e.target.value)}>
            <option value="featured">FEATURED</option>
            <option value="price-asc">PRICE ↑</option>
            <option value="price-desc">PRICE ↓</option>
            <option value="rating-desc">TOP RATED</option>
            <option value="discount-desc">BIGGEST CUT</option>
          </select>
        </label>
      </div>
    </div>
  );
}
