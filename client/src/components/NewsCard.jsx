import { ArrowUpRight, Clock, Flame, Globe, MessageSquare } from 'lucide-react';
import BookmarkButton from './BookmarkButton.jsx';
import {
  formatCompact,
  formatFullDate,
  formatNumber,
  formatRelativeTime,
  getDomain,
  safeHttpUrl,
  stripHtmlText,
  truncateText,
} from '../utils.js';

function rankTone(rank) {
  if (rank === 1) return 'text-emerald-300';
  if (rank === 2) return 'text-cyan-300';
  if (rank === 3) return 'text-sky-300';
  return 'text-slate-600';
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
  const timeTitle = formatFullDate(item.timestamp);
  const author = typeof item.author === 'string' && item.author.trim() ? item.author.trim() : null;
  const score = Number.isFinite(Number(item.score)) ? Number(item.score) : 0;
  const comments = Number.isFinite(Number(item.comments)) ? Number(item.comments) : 0;

  return (
    <article className="group relative flex gap-3 overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/55 p-4 backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/35 hover:bg-slate-900/80 hover:shadow-xl hover:shadow-cyan-950/20 sm:gap-4 sm:p-5">
      <div aria-hidden="true" className="flex w-7 shrink-0 flex-col items-center pt-0.5 sm:w-9">
        <span className={`font-mono text-lg font-bold leading-none sm:text-xl ${rankTone(rank)}`}>
          {String(rank).padStart(2, '0')}
        </span>
        <span className="mt-2 h-full w-px bg-gradient-to-b from-slate-700/70 to-transparent" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400">
              <span className="inline-flex max-w-full items-center gap-1 rounded-md border border-slate-700/70 bg-slate-800/60 px-1.5 py-0.5 font-mono text-[11px] text-cyan-200/90">
                <Globe aria-hidden="true" className="h-3 w-3 shrink-0" />
                <span className="truncate">{domain}</span>
              </span>
              {isTextPost ? (
                <span className="rounded-md border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 font-medium text-violet-300">
                  Text post
                </span>
              ) : null}
              {timeLabel ? (
                <span
                  className="inline-flex items-center gap-1"
                  title={timeTitle ? `Posted ${timeTitle}` : undefined}
                >
                  <Clock aria-hidden="true" className="h-3 w-3" />
                  {timeLabel}
                </span>
              ) : null}
              {author ? (
                <span className="min-w-0 max-w-full wrap-anywhere">
                  by <span className="font-mono text-slate-300">{author}</span>
                </span>
              ) : null}
            </div>

            <h3 className="mt-1.5 min-w-0 wrap-anywhere text-[15px] font-semibold leading-snug text-slate-50 sm:text-base">
              {articleHref ? (
                <a
                  href={articleHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm transition-colors hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  {title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                title
              )}
            </h3>

            {snippet ? (
              <p className="mt-2 wrap-anywhere line-clamp-3 text-sm leading-relaxed text-slate-400">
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

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1" title={`${formatNumber(score)} points`}>
            <Flame aria-hidden="true" className="h-3.5 w-3.5 text-orange-400/90" />
            <span className="font-mono text-slate-200">{formatCompact(score)}</span>
            <span>points</span>
          </span>

          {hnHref ? (
            <a
              href={hnHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-sm transition-colors hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            >
              <MessageSquare aria-hidden="true" className="h-3.5 w-3.5" />
              {comments > 0 ? (
                <>
                  <span className="font-mono text-slate-200">{formatCompact(comments)}</span>
                  <span>comments</span>
                </>
              ) : (
                <span>Discuss on HN</span>
              )}
              <span className="sr-only"> on Hacker News (opens in a new tab)</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-1">
              <MessageSquare aria-hidden="true" className="h-3.5 w-3.5" />
              <span className="font-mono text-slate-200">{formatCompact(comments)}</span>
              <span>comments</span>
            </span>
          )}

          {articleHref ? (
            <a
              href={articleHref}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-1 rounded-sm font-medium text-cyan-300/90 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            >
              Read article
              <span className="sr-only"> {domain} (opens in a new tab)</span>
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
