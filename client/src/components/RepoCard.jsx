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
    'inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-lg border px-2 font-mono text-[11px] font-bold';
  if (rank === 1) return `${base} border-yellow-200 bg-sun-soft text-amber-700`;
  if (rank === 2) return `${base} border-blue-100 bg-brand-soft text-brand`;
  if (rank === 3) return `${base} border-red-100 bg-coral-soft text-coral`;
  return `${base} border-line bg-canvas text-muted`;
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
  const visibleTopics = topics.slice(0, 3);
  const extraTopics = topics.length - visibleTopics.length;

  const language = typeof repo.language === 'string' && repo.language.trim() ? repo.language.trim() : null;
  const license =
    typeof repo.license === 'string' && repo.license && repo.license !== 'NOASSERTION' ? repo.license : null;

  const updatedAt = repo.pushedAt || repo.updatedAt;
  const updatedLabel = formatRelativeTime(updatedAt);
  const updatedTitle = formatFullDate(updatedAt);
  const openIssues = Number.isFinite(Number(repo.openIssues)) ? Number(repo.openIssues) : 0;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-card-hover sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-sun/10 blur-2xl transition-transform duration-500 group-hover:scale-125"
      />

      <div className="relative flex items-start gap-3.5">
        <Avatar src={repo.avatarUrl} name={owner || fullName} className="h-12 w-12" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={rankBadgeClass(rank)}>#{rank}</span>
            {owner ? (
              <span className="truncate text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                {owner}
              </span>
            ) : null}
          </div>
          <h3 className="mt-1.5 min-w-0 wrap-anywhere text-lg font-extrabold leading-snug text-ink sm:text-xl">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                title={updatedTitle || undefined}
                className="transition-colors hover:text-brand"
              >
                {ownerPart ? (
                  <>
                    <span className="font-semibold text-muted">{ownerPart}/</span>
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
        className={`mt-3 line-clamp-3 text-sm font-medium leading-relaxed ${
          hasDescription ? 'text-slate-500' : 'italic text-slate-400'
        }`}
      >
        {description}
      </p>

      {visibleTopics.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {visibleTopics.map((topic) => (
            <span
              key={topic}
              className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold text-slate-500"
            >
              #{topic}
            </span>
          ))}
          {extraTopics > 0 ? (
            <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold text-muted">
              +{extraTopics}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-muted">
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
          <span className="inline-flex items-center gap-1.5 text-ink/80">
            <Star aria-hidden="true" className="h-4 w-4 fill-amber-300 text-amber-400" />
            {formatCompact(repo.stars)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GitFork aria-hidden="true" className="h-4 w-4" />
            {formatCompact(repo.forks)}
          </span>
          {updatedLabel ? (
            <span className="inline-flex items-center gap-1.5" title={updatedTitle || undefined}>
              <Clock aria-hidden="true" className="h-4 w-4" />
              {updatedLabel}
            </span>
          ) : null}
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4">
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[11px] font-semibold text-muted">
            {license ? (
              <>
                <Scale aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                {license}
              </>
            ) : (
              <>
                <CircleDot aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                {formatNumber(openIssues)} open issues
              </>
            )}
          </span>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand transition-all hover:gap-1.5"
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
