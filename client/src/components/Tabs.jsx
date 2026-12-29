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
      className="inline-flex w-full flex-wrap items-center gap-1.5 rounded-[1.8rem] border border-white bg-white/60 p-2 shadow-lg shadow-slate-200/50 backdrop-blur-md sm:w-auto"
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
              'inline-flex flex-1 items-center justify-center gap-2.5 rounded-[1.2rem] px-4 py-3 text-[13px] font-black transition-all duration-300 sm:flex-none sm:px-6',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D77FF]',
              isActive
                ? 'bg-[#4D77FF] text-white shadow-lg shadow-blue-200'
                : 'text-slate-400 hover:bg-slate-100/80 hover:text-slate-600',
            ].join(' ')}
          >
            <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{tab.label}</span>
            <span
              className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-lg px-1.5 font-mono text-[10px] font-black ${
                isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-400'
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
