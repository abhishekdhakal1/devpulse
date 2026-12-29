import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder, resultText, inputId = 'feed-search' }) {
  return (
    <div className="w-full sm:max-w-md lg:w-96">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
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
          className="h-12 w-full rounded-[1.2rem] border border-white bg-white/70 pl-11 pr-11 text-sm font-bold text-[#2D3142] placeholder:text-slate-400 shadow-lg shadow-slate-200/50 backdrop-blur-md transition-all focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            title="Clear search"
            className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      {resultText ? (
        <p className="mt-1.5 min-h-4 text-xs text-slate-500" role="status" aria-live="polite">
          {resultText}
        </p>
      ) : null}
    </div>
  );
}
