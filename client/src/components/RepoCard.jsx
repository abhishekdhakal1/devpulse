import { ArrowUpRight, CircleDot, Clock, GitFork, Scale, Star } from 'lucide-react';
import Avatar from './Avatar.jsx';
import BookmarkButton from './BookmarkButton.jsx';
import {
  formatCompact,
  formatFullDate,
  formatNumber,
  formatRelativeTime,
  getLanguageColor,
  safeHttpUrl,
} from '../utils.js';

function splitFullName(fullName) {
  const index = fullName.indexOf('/');
  if (index === -1) return ['', fullName];
  return [fullName.slice(0, index), fullName.slice(index + 1)];
}

function rankBadgeClass(rank) {
  const base =
    'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md border px-1.5 font-mono text-[10px] font-semibold';
  if (rank <= 3) return `${base} border-emerald-500/40 bg-emerald-500/10 text-emerald-300`;
  return `${base} border-slate-700/70 bg-slate-800/70 text-slate-400`;
}

export default function RepoCard({
  repo,
  rank,
  saved,
  pending,
  bookmarkDisabledReason = null,
  onToggleBookmark,
}) {
  const title = repo.title || repo.fullName || 'Untitled repository';
  const fullName = repo.fullName || title;
  const [ownerPart, namePart] = splitFullName(fullName);
  const owner = repo.owner || ownerPart;
  const href = safeHttpUrl(repo.url);

  const rawDescription = typeof repo.description === 'string' ? repo.description.trim() : '';
  const hasDescription = rawDescription.length > 0;
  const description = hasDescription ? rawDescription : 'No description provided.';

  const topics = Array.isArray(repo.topics)
    ? repo.topics.filter((topic) => typeof topic === 'string' && topic.trim())
    : [];
  const visibleTopics = topics.slice(0, 4);
  const extraTopics = topics.length - visibleTopics.length;

  const language = typeof repo.language === 'string' && repo.language.trim() ? repo.language.trim() : null;
  const license =
    typeof repo.license === 'string' && repo.license && repo.license !== 'NOASSERTION' ? repo.license : null;

  const updatedAt = repo.pushedAt || repo.updatedAt;
  const updatedLabel = formatRelativeTime(updatedAt);
  const updatedTitle = formatFullDate(updatedAt);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[2.5rem] border border-white bg-white/70 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-md transition-all duration-500 hover:-translate-y-2 hover:bg-white hover:shadow-2xl hover:shadow-slate-300/50 sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#FFD93D]/10 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
      />

      <div className="flex items-start gap-4">
        <Avatar src={repo.avatarUrl} name={owner || fullName} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-lg bg-slate-100 px-2 font-black text-slate-500 text-[10px]">
              #{rank}
            </span>
            {owner ? (
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                {owner}
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 min-w-0 wrap-anywhere text-xl font-black leading-tight text-[#2D3142]">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#4D77FF]"
              >
                {ownerPart ? (
                  <>
                    <span className="font-bold text-slate-300">{ownerPart}/</span>
                    {namePart}
                  </>
                ) : (
                  title
                )}
              </a>
            ) : (
              title
            )}
          </h3>
        </div>
        <BookmarkButton
          saved={saved}
          pending={pending}
          disabled={Boolean(bookmarkDisabledReason)}
          disabledReason={bookmarkDisabledReason || undefined}
          onToggle={onToggleBookmark}
          itemLabel={fullName}
        />
      </div>

      <p
        className={`mt-4 line-clamp-3 text-sm font-bold leading-relaxed ${
          hasDescription ? 'text-slate-500' : 'italic text-slate-300'
        }`}
      >
        {description}
      </p>

      <div className="mt-auto pt-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-black text-slate-400">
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
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <Star aria-hidden="true" className="h-4 w-4 text-[#FFD93D]" />
            {formatCompact(repo.stars)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GitFork aria-hidden="true" className="h-4 w-4" />
            {formatCompact(repo.forks)}
          </span>
          {updatedLabel ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock aria-hidden="true" className="h-4 w-4" />
              {updatedLabel}
            </span>
          ) : null}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
          <span className="min-w-0 truncate text-[11px] font-black uppercase tracking-widest text-slate-300">
            {fullName}
          </span>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-black text-[#4D77FF] transition-all hover:gap-2"
            >
              Explore
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
