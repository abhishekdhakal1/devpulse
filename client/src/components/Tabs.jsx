import { useRef } from 'react';
import { Bookmark, Newspaper, TrendingUp } from 'lucide-react';

export const TABS = [
  { id: 'repos', label: 'Trending Repos', icon: TrendingUp },
  { id: 'news', label: 'Tech News', icon: Newspaper },
  { id: 'bookmarks', label: 'Saved Bookmarks', icon: Bookmark },
];

export default function Tabs({ activeTab, onChange, counts }) {
  const tabRefs = useRef({});

  const handleKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TABS.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = TABS[nextIndex];
    onChange(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="DevPulse views"
      className="inline-flex w-full flex-wrap items-center gap-1 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-1.5 backdrop-blur-sm sm:w-auto"
    >
      {TABS.map((tab, index) => {
        const isActive = tab.id === activeTab;
        const Icon = tab.icon;
        const count = counts?.[tab.id];
        return (
          <button
            key={tab.id}
            ref={(node) => {
              tabRefs.current[tab.id] = node;
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={[
              'inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-2.5 py-2.5 text-xs font-medium transition-all duration-200 sm:flex-none sm:px-4 sm:text-sm',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70',
              isActive
                ? 'bg-gradient-to-b from-emerald-500/20 to-emerald-500/10 text-emerald-200 shadow-sm ring-1 ring-emerald-500/30'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200',
            ].join(' ')}
          >
            <Icon aria-hidden="true" className={`h-4 w-4 shrink-0 ${isActive ? 'text-emerald-300' : ''}`} />
            <span>{tab.label}</span>
            <span
              className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-semibold ${
                isActive ? 'bg-emerald-400/20 text-emerald-200' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {typeof count === 'number' ? count : '–'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
