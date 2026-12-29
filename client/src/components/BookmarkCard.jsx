import {
  ArrowUpRight,
  Clock,
  Flame,
  FolderGit2,
  GitFork,
  Loader2,
  MessageSquare,
  Newspaper,
  Star,
  Trash2,
} from 'lucide-react';
import {
  formatCompact,
  formatRelativeTime,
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

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-line bg-white p-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-card-hover sm:p-5">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className={`mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-105 ${
            isRepo
              ? 'border-blue-100 bg-brand-soft text-brand'
              : 'border-red-100 bg-coral-soft text-coral'
          }`}
        >
          {isRepo ? <FolderGit2 className="h-5 w-5" /> : <Newspaper className="h-5 w-5" />}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-semibold text-muted">
            <span
              className={`rounded-full px-2.5 py-1 font-bold uppercase tracking-wide ${
                isRepo ? 'bg-brand-soft text-brand' : 'bg-coral-soft text-coral'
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

          <h3 className="mt-2 min-w-0 wrap-anywhere text-base font-extrabold leading-snug text-ink sm:text-lg">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-brand"
              >
                {title}
              </a>
            ) : (
              title
            )}
          </h3>

          {description ? (
            <p className="mt-1 line-clamp-1 wrap-anywhere text-sm font-medium text-slate-500">
              {description}
            </p>
          ) : null}

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-muted">
            {isRepo ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <Star aria-hidden="true" className="h-4 w-4 fill-amber-300 text-amber-400" />
                  <span className="text-ink/80">{formatCompact(bookmark.stars)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GitFork aria-hidden="true" className="h-4 w-4" />
                  {formatCompact(bookmark.forks)}
                </span>
                {owner ? <span className="truncate">by {owner}</span> : null}
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <Flame aria-hidden="true" className="h-4 w-4 text-coral" />
                  <span className="text-ink/80">{formatCompact(bookmark.score)}</span> pts
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare aria-hidden="true" className="h-4 w-4 text-brand" />
                  <span className="text-ink/80">{formatCompact(bookmark.comments)}</span> comments
                </span>
                {author ? <span className="truncate">By {author}</span> : null}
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
              title="Open link"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-brand shadow-sm transition-all hover:border-blue-200 hover:bg-brand-soft"
            >
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          ) : null}
          <button
            type="button"
            onClick={onRemove}
            disabled={pending}
            aria-label={`Remove: ${title}`}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line bg-white px-3 text-xs font-semibold text-muted shadow-sm transition-all hover:border-red-100 hover:bg-coral-soft hover:text-coral disabled:cursor-wait disabled:opacity-50"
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
