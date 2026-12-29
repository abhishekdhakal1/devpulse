import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder, resultText, inputId = 'feed-search' }) {
  return (
    <div className="w-full sm:max-w-md lg:w-[23rem]">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        />
        <label htmlFor={inputId} className="sr-only">
          {placeholder}
        </label>
        <input
          id={inputId}
          type="search"
          inputMode="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          maxLength={200}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-2xl border border-transparent bg-canvas pl-10 pr-10 text-sm font-medium text-ink placeholder:text-muted/80 transition-all focus:border-blue-200 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/10 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            title="Clear search"
            className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      {resultText ? (
        <p className="mt-1.5 min-h-4 text-xs font-medium text-muted" role="status" aria-live="polite">
          {resultText}
        </p>
      ) : null}
    </div>
  );
}
