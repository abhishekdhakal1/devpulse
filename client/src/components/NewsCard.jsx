import { ArrowUpRight, Clock, Flame, Globe, MessageSquare } from 'lucide-react';
import BookmarkButton from './BookmarkButton.jsx';
import {
  formatCompact,
  formatRelativeTime,
  getDomain,
  safeHttpUrl,
  stripHtmlText,
  truncateText,
} from '../utils.js';

function rankTone(rank) {
  if (rank === 1) return 'border-yellow-200 bg-sun-soft text-amber-700';
  if (rank === 2) return 'border-blue-100 bg-brand-soft text-brand';
  if (rank === 3) return 'border-red-100 bg-coral-soft text-coral';
  return 'border-line bg-canvas text-muted';
}

export default function NewsCard({
  item,
  rank,
  saved,
  pending,
  bookmarkDisabledReason = null,
  onToggleBookmark,
}) {
  const title = typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Untitled story';
  const articleHref = safeHttpUrl(item.url);

  let hnHref = safeHttpUrl(item.hnUrl);
  if (!hnHref && typeof item.id === 'string') {
    const match = /^hn-(\d+)$/.exec(item.id);
    if (match) hnHref = `https://news.ycombinator.com/item?id=${match[1]}`;
  }

  const domain = getDomain(item.url);
  const isTextPost = Boolean(item.isTextPost);
  const snippet = isTextPost ? stripHtmlText(item.snippet, 260) : '';
  const timeLabel = formatRelativeTime(item.timestamp);
  const author = typeof item.author === 'string' && item.author.trim() ? item.author.trim() : null;
  const score = Number.isFinite(Number(item.score)) ? Number(item.score) : 0;
  const comments = Number.isFinite(Number(item.comments)) ? Number(item.comments) : 0;

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-card-hover sm:p-6">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border font-mono text-sm font-bold ${rankTone(rank)}`}
        >
          {String(rank).padStart(2, '0')}
        </span>

        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-brand">
                <Globe aria-hidden="true" className="h-3.5 w-3.5" />
                {domain}
              </span>
              {timeLabel ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                  {timeLabel}
                </span>
              ) : null}
              {author ? <span>By {author}</span> : null}
            </div>

            <h3 className="mt-2.5 min-w-0 wrap-anywhere text-lg font-extrabold leading-snug text-ink sm:text-xl">
              {articleHref ? (
                <a
                  href={articleHref}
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

            {snippet ? (
              <p className="mt-2.5 line-clamp-3 text-sm font-medium leading-relaxed text-slate-500">
                {snippet}
              </p>
            ) : null}
          </div>

          <BookmarkButton
            saved={saved}
            pending={pending}
            disabled={Boolean(bookmarkDisabledReason)}
            disabledReason={bookmarkDisabledReason || undefined}
            onToggle={onToggleBookmark}
            itemLabel={truncateText(title, 60)}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 pl-0 text-xs font-semibold text-muted sm:pl-14">
        <span className="inline-flex items-center gap-1.5">
          <Flame aria-hidden="true" className="h-4 w-4 text-coral" />
          <span className="text-ink/80">{formatCompact(score)}</span> pts
        </span>

        <span className="inline-flex items-center gap-1.5">
          <MessageSquare aria-hidden="true" className="h-4 w-4 text-brand" />
          <span className="text-ink/80">{formatCompact(comments)}</span> comments
        </span>

        {articleHref ? (
          <a
            href={articleHref}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-brand transition-all hover:gap-1.5"
          >
            Read more
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>
        ) : hnHref ? (
          <a
            href={hnHref}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-brand transition-all hover:gap-1.5"
          >
            Discuss on HN
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>
        ) : null}
      </div>
    </article>
  );
}
