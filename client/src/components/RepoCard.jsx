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
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/35 hover:bg-slate-900/80 hover:shadow-xl hover:shadow-emerald-950/30">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-500/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
      />

      <div className="flex items-start gap-3">
        <Avatar src={repo.avatarUrl} name={owner || fullName} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={rankBadgeClass(rank)}>#{rank}</span>
            {owner ? (
              <span className="min-w-0 max-w-full wrap-anywhere text-xs font-medium text-slate-400">
                {owner}
              </span>
            ) : null}
            {repo.archived ? (
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                Archived
              </span>
            ) : null}
          </div>
          <h3 className="mt-1 min-w-0 wrap-anywhere text-[15px] font-semibold leading-snug text-slate-50">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm transition-colors hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
              >
                {ownerPart ? (
                  <>
                    <span className="font-normal text-slate-400">{ownerPart}/</span>
                    {namePart}
                  </>
                ) : (
                  title
                )}
                <span className="sr-only"> (opens on GitHub in a new tab)</span>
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
        className={`mt-3 wrap-anywhere line-clamp-2 text-sm leading-relaxed ${
          hasDescription ? 'text-slate-300/90' : 'italic text-slate-500'
        }`}
      >
        {description}
      </p>

      {visibleTopics.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Topics">
          {visibleTopics.map((topic) => (
            <li
              key={topic}
              className="max-w-full wrap-anywhere rounded-md border border-slate-700/70 bg-slate-800/60 px-2 py-0.5 font-mono text-[11px] text-slate-300 transition-colors group-hover:border-slate-600/80"
            >
              {topic}
            </li>
          ))}
          {extraTopics > 0 ? (
            <li
              className="rounded-md border border-slate-700/50 bg-slate-800/30 px-2 py-0.5 font-mono text-[11px] text-slate-400"
              title={topics.slice(4).join(', ')}
            >
              +{extraTopics}
            </li>
          ) : null}
        </ul>
      ) : null}

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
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
          <span
            className="inline-flex items-center gap-1"
            title={`${formatNumber(repo.stars)} stars`}
          >
            <Star aria-hidden="true" className="h-3.5 w-3.5 text-amber-300/90" />
            <span className="font-mono text-slate-300">{formatCompact(repo.stars)}</span>
            <span className="sr-only">stars</span>
          </span>
          <span
            className="inline-flex items-center gap-1"
            title={`${formatNumber(repo.forks)} forks`}
          >
            <GitFork aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="font-mono text-slate-300">{formatCompact(repo.forks)}</span>
            <span className="sr-only">forks</span>
          </span>
          <span
            className="inline-flex items-center gap-1"
            title={`${formatNumber(repo.openIssues)} open issues`}
          >
            <CircleDot aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="font-mono text-slate-300">{formatCompact(repo.openIssues)}</span>
            <span className="sr-only">open issues</span>
          </span>
          {license ? (
            <span className="inline-flex items-center gap-1" title={`License: ${license}`}>
              <Scale aria-hidden="true" className="h-3.5 w-3.5" />
              {license}
            </span>
          ) : null}
          {updatedLabel ? (
            <span
              className="inline-flex items-center gap-1"
              title={updatedTitle ? `Last updated ${updatedTitle}` : undefined}
            >
              <Clock aria-hidden="true" className="h-3.5 w-3.5" />
              Updated {updatedLabel}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-800/70 pt-3">
          <span className="min-w-0 truncate font-mono text-[11px] text-slate-500" title={fullName}>
            {fullName}
          </span>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-sm text-xs font-medium text-emerald-300/90 transition-colors hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
            >
              View repo
              <span className="sr-only"> {fullName} on GitHub (opens in a new tab)</span>
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
