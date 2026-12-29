import {
  ArrowUpRight,
  Clock,
  Flame,
  FolderGit2,
  GitFork,
  Globe,
  Loader2,
  MessageSquare,
  Newspaper,
  Star,
  Trash2,
} from 'lucide-react';
import {
  formatCompact,
  formatFullDate,
  formatNumber,
  formatRelativeTime,
  getDomain,
  getLanguageColor,
  safeHttpUrl,
} from '../utils.js';

export default function BookmarkCard({ bookmark, pending, onRemove }) {
  const isRepo = bookmark.source === 'github';
  const title =
    typeof bookmark.title === 'string' && bookmark.title.trim()
      ? bookmark.title.trim()
      : isRepo
        ? 'Untitled repository'
        : 'Untitled story';
  const href = safeHttpUrl(bookmark.url);

  const savedLabel = formatRelativeTime(bookmark.savedAt);

  const language =
    isRepo && typeof bookmark.language === 'string' && bookmark.language.trim()
      ? bookmark.language.trim()
      : null;
  const description =
    isRepo && typeof bookmark.description === 'string' && bookmark.description.trim()
      ? bookmark.description.trim()
      : '';
  const owner = isRepo && typeof bookmark.owner === 'string' && bookmark.owner.trim() ? bookmark.owner.trim() : null;
  const author =
    !isRepo && typeof bookmark.author === 'string' && bookmark.author.trim() ? bookmark.author.trim() : null;
  const postedLabel = !isRepo ? formatRelativeTime(bookmark.timestamp) : '';

  return (
    <article className="group relative overflow-hidden rounded-[2.5rem] border border-white bg-white/70 p-5 shadow-xl shadow-slate-200/40 backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-2xl sm:p-6">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className={`mt-1 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-110 ${
            isRepo
              ? 'border-blue-100 bg-blue-50 text-blue-500'
              : 'border-pink-100 bg-pink-50 text-pink-500'
          }`}
        >
          {isRepo ? <FolderGit2 className="h-6 w-6" /> : <Newspaper className="h-6 w-6" />}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-black uppercase tracking-widest text-slate-400">
            <span
              className={`rounded-xl px-2.5 py-1 font-black ${
                isRepo
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-pink-100 text-pink-600'
              }`}
            >
              {isRepo ? 'Repo' : 'News'}
            </span>
            {savedLabel ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                Saved {savedLabel}
              </span>
            ) : null}
            {language ? (
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: getLanguageColor(language) }}
                />
                {language}
              </span>
            ) : null}
          </div>

          <h3 className="mt-2.5 min-w-0 wrap-anywhere text-lg font-black leading-tight text-[#2D3142]">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#4D77FF]"
              >
                {title}
              </a>
            ) : (
              title
            )}
          </h3>

          {description ? (
            <p className="mt-1.5 wrap-anywhere line-clamp-1 text-sm font-bold text-slate-500">
              {description}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-black text-slate-400">
            {isRepo ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Star aria-hidden="true" className="h-4 w-4 text-[#FFD93D]" />
                  {formatCompact(bookmark.stars)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GitFork aria-hidden="true" className="h-4 w-4" />
                  {formatCompact(bookmark.forks)}
                </span>
                {owner ? (
                  <span className="truncate text-slate-300 uppercase tracking-widest">{owner}</span>
                ) : null}
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <Flame aria-hidden="true" className="h-4 w-4 text-[#FF6B6B]" />
                  {formatCompact(bookmark.score)} <span className="text-slate-300">pts</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare aria-hidden="true" className="h-4 w-4 text-[#4D77FF]" />
                  {formatCompact(bookmark.comments)} <span className="text-slate-300">msg</span>
                </span>
                {author ? (
                  <span className="truncate">By {author}</span>
                ) : null}
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${title}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 transition-all hover:bg-slate-50 hover:ring-slate-200"
            >
              <ArrowUpRight aria-hidden="true" className="h-5 w-5 text-[#4D77FF]" />
            </a>
          ) : null}
          <button
            type="button"
            onClick={onRemove}
            disabled={pending}
            aria-label={`Remove: ${title}`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-xs font-black text-slate-400 shadow-sm ring-1 ring-slate-100 transition-all hover:bg-red-50 hover:text-red-500 hover:ring-red-100 disabled:opacity-50"
          >
            {pending ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 aria-hidden="true" className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Remove</span>
          </button>
        </div>
      </div>
    </article>
  );
}
