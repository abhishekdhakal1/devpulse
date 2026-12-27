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
  const savedTitle = formatFullDate(bookmark.savedAt);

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
    <article className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/55 p-4 backdrop-blur-sm transition-all duration-300 hover:border-slate-700 hover:bg-slate-900/80 sm:p-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
            isRepo
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
          }`}
        >
          {isRepo ? <FolderGit2 className="h-4 w-4" /> : <Newspaper className="h-4 w-4" />}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400">
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                isRepo
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
              }`}
            >
              {isRepo ? 'Repo' : 'News'}
            </span>
            {savedLabel ? (
              <span
                className="inline-flex items-center gap-1"
                title={savedTitle ? `Saved ${savedTitle}` : undefined}
              >
                <Clock aria-hidden="true" className="h-3 w-3" />
                Saved {savedLabel}
              </span>
            ) : null}
            {language ? (
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: getLanguageColor(language) }}
                />
                {language}
              </span>
            ) : null}
            {!isRepo ? (
              <span className="inline-flex items-center gap-1 font-mono">
                <Globe aria-hidden="true" className="h-3 w-3" />
                {getDomain(bookmark.url)}
              </span>
            ) : null}
          </div>

          <h3 className="mt-1.5 min-w-0 wrap-anywhere text-[15px] font-semibold leading-snug text-slate-50">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm transition-colors hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
              >
                {title}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              title
            )}
          </h3>

          {description ? (
            <p className="mt-1 wrap-anywhere line-clamp-1 text-sm text-slate-400">
              {description}
            </p>
          ) : null}

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
            {isRepo ? (
              <>
                <span
                  className="inline-flex items-center gap-1"
                  title={`${formatNumber(bookmark.stars)} stars`}
                >
                  <Star aria-hidden="true" className="h-3.5 w-3.5 text-amber-300/90" />
                  <span className="font-mono text-slate-200">{formatCompact(bookmark.stars)}</span>
                  <span>stars</span>
                </span>
                <span
                  className="inline-flex items-center gap-1"
                  title={`${formatNumber(bookmark.forks)} forks`}
                >
                  <GitFork aria-hidden="true" className="h-3.5 w-3.5" />
                  <span className="font-mono text-slate-200">{formatCompact(bookmark.forks)}</span>
                  <span>forks</span>
                </span>
                {owner ? (
                  <span className="min-w-0 max-w-full wrap-anywhere font-mono text-slate-500">{owner}</span>
                ) : null}
              </>
            ) : (
              <>
                <span
                  className="inline-flex items-center gap-1"
                  title={`${formatNumber(bookmark.score)} points`}
                >
                  <Flame aria-hidden="true" className="h-3.5 w-3.5 text-orange-400/90" />
                  <span className="font-mono text-slate-200">{formatCompact(bookmark.score)}</span>
                  <span>points</span>
                </span>
                <span
                  className="inline-flex items-center gap-1"
                  title={`${formatNumber(bookmark.comments)} comments`}
                >
                  <MessageSquare aria-hidden="true" className="h-3.5 w-3.5" />
                  <span className="font-mono text-slate-200">{formatCompact(bookmark.comments)}</span>
                  <span>comments</span>
                </span>
                {author ? (
                  <span className="min-w-0 max-w-full wrap-anywhere">
                    by <span className="font-mono text-slate-300">{author}</span>
                  </span>
                ) : null}
                {postedLabel ? (
                  <span className="inline-flex items-center gap-1">
                    <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                    {postedLabel}
                  </span>
                ) : null}
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${title} in a new tab`}
              title="Open link"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-800/60 text-slate-400 transition hover:border-slate-600 hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
            >
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          ) : null}
          <button
            type="button"
            onClick={onRemove}
            disabled={pending}
            aria-label={`Remove bookmark: ${title}`}
            title="Remove bookmark"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/60 px-2.5 text-xs font-medium text-slate-400 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/70 disabled:cursor-wait disabled:opacity-60 md:px-3"
          >
            {pending ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
            ) : (
              <Trash2 aria-hidden="true" className="h-4 w-4" />
            )}
            <span className="hidden md:inline">Remove</span>
          </button>
        </div>
      </div>
    </article>
  );
}
