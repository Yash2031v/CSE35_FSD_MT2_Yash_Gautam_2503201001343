import { useEffect, useRef } from 'react';

export default function SearchBar({ value, onChange, onClear, isSearching }) {
  const inputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="search-bar" role="search">
      <span className="search-bar__prefix" aria-hidden="true">
        FIND
      </span>
      <input
        ref={inputRef}
        type="search"
        className="search-bar__input"
        placeholder="phone, mascara, oak chair..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search catalog"
      />
      {isSearching && <span className="search-bar__spinner" aria-hidden="true" />}
      {!value && !isSearching && (
        <kbd className="search-bar__kbd" aria-hidden="true">
          /
        </kbd>
      )}
      {value && !isSearching && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={onClear}
          aria-label="Clear search"
        >
          CLR
        </button>
      )}
    </div>
  );
}
