import { useMemo } from "react";
import type { Note } from "../api";
import type { NotesStatus } from "../hooks/useNotes";
import { formatNumber, normalizeForSearch } from "../utils";
import {
  AlertCircleIcon,
  CloudOffIcon,
  RefreshIcon,
  SearchIcon,
  XIcon,
} from "./Icons";
import { NoteCard } from "./NoteCard";

interface LibraryProps {
  notes: Note[];
  status: NotesStatus;
  error: string | null;
  isRefreshing: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onRefresh: () => void | Promise<void>;
  onOpenNote: (id: number) => void;
  onDeleteNote: (note: Note) => void;
  onWriteFirst: () => void;
}

function EmptyShelfIllustration() {
  return (
    <svg
      className="empty-shelf"
      viewBox="0 0 220 150"
      role="img"
      aria-label="قفسه‌ی خالی با چند کتاب"
    >
      <circle cx="112" cy="70" r="55" fill="#f6e4c0" opacity=".75" />
      <ellipse cx="110" cy="128" rx="74" ry="7" fill="#173d32" opacity=".08" />
      <path
        d="M42 110h136"
        stroke="#173d32"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <rect
        x="65"
        y="67"
        width="18"
        height="43"
        rx="4"
        fill="#173d32"
        transform="rotate(-4 74 110)"
      />
      <rect x="89" y="54" width="21" height="56" rx="4" fill="#dd8565" />
      <rect x="115" y="63" width="17" height="47" rx="4" fill="#e7b95b" />
      <path d="m141 110 11-38 14 4-10 34Z" fill="#79a391" />
      <path
        d="M70 78h8M97 66v25M119 74h9"
        stroke="#fff9ec"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".78"
      />
      <path
        d="M46 45c.35 2.7 1.65 4 4.35 4.35-2.7.35-4 1.65-4.35 4.35-.35-2.7-1.65-4-4.35-4.35 2.7-.35 4-1.65 4.35-4.35Z"
        fill="#d49b35"
      />
      <circle cx="176" cy="47" r="3.5" fill="#dd8565" />
      <circle cx="52" cy="86" r="2.2" fill="#86a2b4" />
    </svg>
  );
}

function SkeletonCard() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton-line skeleton-line--number" />
      <div className="skeleton-line skeleton-line--title" />
      <div className="skeleton-line" />
      <div className="skeleton-line" />
      <div className="skeleton-line skeleton-line--medium" />
      <div className="skeleton-line skeleton-line--footer" />
    </div>
  );
}

export function Library({
  notes,
  status,
  error,
  isRefreshing,
  query,
  onQueryChange,
  onRefresh,
  onOpenNote,
  onDeleteNote,
  onWriteFirst,
}: LibraryProps) {
  const normalizedQuery = useMemo(() => normalizeForSearch(query), [query]);
  const isSearching = normalizedQuery.length > 0;
  const displayQuery = query.trim();

  const visibleNotes = useMemo(() => {
    if (!normalizedQuery) return notes;
    const terms = normalizedQuery.split(" ").filter(Boolean);

    return notes.filter((note) => {
      const searchable = normalizeForSearch(`${note.title} ${note.text ?? ""}`);
      return terms.every((term) => searchable.includes(term));
    });
  }, [notes, normalizedQuery]);

  const isBusy = status === "loading" || isRefreshing;
  const refreshLabel =
    status === "loading"
      ? "در حال بارگذاری قفسه"
      : isRefreshing
        ? "در حال تازه‌سازی قفسه"
        : "تازه‌سازی قفسه";

  let summary: string | null = null;
  if (status === "ready") {
    if (isSearching) {
      summary =
        visibleNotes.length === 0
          ? `برای «${displayQuery}» نتیجه‌ای پیدا نشد.`
          : `${formatNumber(visibleNotes.length)} نتیجه برای «${displayQuery}»`;
    } else if (notes.length > 0) {
      summary = "تازه‌ترین ایده‌ها اول قفسه‌اند.";
    } else {
      summary = "قفسه منتظر اولین ایده‌ست.";
    }
  }

  return (
    <section className="library" aria-labelledby="library-title">
      <header className="library__head">
        <div>
          <p className="section-kicker">قفسه‌ی شخصی</p>
          <div className="library__title-line">
            <h2 id="library-title">ایده‌های من</h2>
            {status === "ready" ? (
              <span className="count-pill" aria-label={`${formatNumber(notes.length)} یادداشت`}>
                {formatNumber(notes.length)}
              </span>
            ) : null}
          </div>
        </div>

        <div className="library__tools">
          <label className="search-field">
            <SearchIcon />
            <span className="sr-only">جستجو در یادداشت‌ها</span>
            <input
              type="text"
              inputMode="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="جستجو در ایده‌ها..."
              autoComplete="off"
              spellCheck={false}
            />
            {query ? (
              <button
                type="button"
                className="search-field__clear"
                onClick={() => onQueryChange("")}
                aria-label="پاک کردن جستجو"
                title="پاک کردن جستجو"
              >
                <XIcon />
              </button>
            ) : null}
          </label>

          <button
            type="button"
            className={`icon-button${isBusy ? " is-spinning" : ""}`}
            onClick={() => {
              void onRefresh();
            }}
            disabled={isBusy}
            aria-label={refreshLabel}
            title={refreshLabel}
          >
            <RefreshIcon />
          </button>
        </div>
      </header>

      <p className="library__meta" aria-live="polite">
        {summary}
      </p>

      <div className="library__body" aria-busy={isBusy && status === "ready"}>
        {status === "loading" ? (
          <>
            <span className="sr-only" role="status">
              در حال چیدن قفسه…
            </span>
            <div className="notes-grid">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </>
        ) : null}

        {status === "error" ? (
          <div className="state-card state-card--error" role="alert">
            <div className="state-card__icon">
              <CloudOffIcon />
            </div>
            <h3>به قفسه وصل نشدیم</h3>
            <p>{error ?? "ارتباط با سرور برقرار نشد. کمی بعد دوباره امتحان کن."}</p>
            <button
              type="button"
              className="button button--primary"
              onClick={() => {
                void onRefresh();
              }}
            >
              <RefreshIcon />
              دوباره امتحان کن
            </button>
            <p className="state-card__hint">
              اگر پروژه را روی سیستم خودت اجرا می‌کنی، مطمئن شو سرور API روشنه
              و آدرسش درست تنظیم شده.
            </p>
          </div>
        ) : null}

        {status === "ready" && notes.length === 0 ? (
          <div className="state-card state-card--empty">
            <EmptyShelfIllustration />
            <h3>قفسه‌ات هنوز خالیه</h3>
            <p>
              اولین ایده‌ات رو از فرم «ایده‌ی تازه» بنویس تا همین‌جا جا بگیره.
            </p>
            <button type="button" className="button button--primary" onClick={onWriteFirst}>
              نوشتن اولین ایده
            </button>
          </div>
        ) : null}

        {status === "ready" && notes.length > 0 && visibleNotes.length === 0 ? (
          <div className="state-card state-card--search">
            <div className="state-card__icon">
              <AlertCircleIcon />
            </div>
            <h3>چیزی با این عبارت پیدا نشد</h3>
            <p>املای عبارت رو چک کن یا یک کلمه‌ی کوتاه‌تر و کلی‌تر امتحان کن.</p>
            <button
              type="button"
              className="button button--soft"
              onClick={() => onQueryChange("")}
            >
              پاک کردن جستجو
            </button>
          </div>
        ) : null}

        {status === "ready" && visibleNotes.length > 0 ? (
          <div className="notes-grid">
            {visibleNotes.map((note, index) => (
              <NoteCard
                key={note.id}
                note={note}
                order={index}
                onOpen={onOpenNote}
                onDelete={onDeleteNote}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
