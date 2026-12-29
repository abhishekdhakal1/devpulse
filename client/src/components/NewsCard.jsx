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
  if (rank === 1) return 'text-[#FFD93D]';
  if (rank === 2) return 'text-[#4D77FF]';
  if (rank === 3) return 'text-[#FF6B6B]';
  return 'text-slate-200';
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
    <article className="group relative flex gap-4 overflow-hidden rounded-[2.5rem] border border-white bg-white/70 p-5 shadow-xl shadow-slate-200/40 backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-2xl sm:gap-6 sm:p-7">
      <div aria-hidden="true" className="flex w-10 shrink-0 flex-col items-center pt-1 sm:w-12">
        <span className={`text-2xl font-black leading-none sm:text-3xl ${rankTone(rank)}`}>
          {String(rank).padStart(2, '0')}
        </span>
        <span className="mt-4 h-full w-1.5 rounded-full bg-slate-100" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-black uppercase tracking-wider text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-2.5 py-1 text-[#4D77FF]">
                <Globe aria-hidden="true" className="h-3.5 w-3.5" />
                {domain}
              </span>
              {timeLabel ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                  {timeLabel}
                </span>
              ) : null}
              {author ? (
                <span>By {author}</span>
              ) : null}
            </div>

            <h3 className="mt-3 min-w-0 wrap-anywhere text-lg font-black leading-tight text-[#2D3142] sm:text-xl">
              {articleHref ? (
                <a
                  href={articleHref}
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

            {snippet ? (
              <p className="mt-3 line-clamp-3 text-sm font-bold leading-relaxed text-slate-500">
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

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-black text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Flame aria-hidden="true" className="h-4 w-4 text-[#FF6B6B]" />
            {formatCompact(score)} <span className="text-slate-300">pts</span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <MessageSquare aria-hidden="true" className="h-4 w-4 text-[#4D77FF]" />
            {formatCompact(comments)} <span className="text-slate-300">msg</span>
          </span>

          {articleHref ? (
            <a
              href={articleHref}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-1.5 text-xs font-black text-[#4D77FF] transition-all hover:gap-2"
            >
              Read More
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

