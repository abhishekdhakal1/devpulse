import { useRef } from 'react';
import { Bookmark, Newspaper, TrendingUp } from 'lucide-react';

export const TABS = [
  { id: 'repos', label: 'Trending Repos', shortLabel: 'Repos', icon: TrendingUp },
  { id: 'news', label: 'Tech News', shortLabel: 'News', icon: Newspaper },
  { id: 'bookmarks', label: 'Saved Bookmarks', shortLabel: 'Saved', icon: Bookmark },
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
      className="inline-flex w-full min-w-0 items-center gap-1 rounded-2xl bg-canvas p-1.5 sm:w-auto"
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
              'inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-semibold transition-all duration-200 sm:flex-none sm:gap-2 sm:px-4 sm:text-[13px]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
              isActive
                ? 'bg-brand text-white shadow-md shadow-blue-200/70'
                : 'text-muted hover:bg-white hover:text-ink',
            ].join(' ')}
          >
            <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">{tab.shortLabel}</span>
            <span className="hidden sm:inline">{tab.label}</span>
            <span
              className={`hidden h-5 min-w-5 shrink-0 items-center justify-center rounded-lg px-1.5 font-mono text-[10px] font-bold sm:inline-flex ${
                isActive ? 'bg-white/20 text-white' : 'bg-white text-muted'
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
