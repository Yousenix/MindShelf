import type { CSSProperties } from "react";
import type { Note } from "../api";
import { formatNumber } from "../utils";
import { ArrowLeftIcon, TrashIcon } from "./Icons";

const CARD_ACCENTS = ["#e7b95b", "#dd8565", "#79a391", "#86a2b4"] as const;

interface NoteCardProps {
  note: Note;
  order: number;
  onOpen: (id: number) => void;
  onDelete: (note: Note) => void;
}

export function NoteCard({ note, order, onOpen, onDelete }: NoteCardProps) {
  const accentIndex = Math.abs(note.id - 1) % CARD_ACCENTS.length;
  const accent = CARD_ACCENTS[accentIndex] ?? CARD_ACCENTS[0];
  const hasText = Boolean(note.text?.trim());
  const style = {
    "--note-accent": accent,
    "--note-order": Math.min(order, 8),
  } as CSSProperties;

  return (
    <article className="note-card" style={style}>
      <div className="note-card__top">
        <span className="note-card__id">ایده {formatNumber(note.id)}</span>
        <button
          type="button"
          className="note-card__delete"
          onClick={() => onDelete(note)}
          aria-label={`حذف یادداشت «${note.title}»`}
          title="حذف از قفسه"
        >
          <TrashIcon />
        </button>
      </div>

      <h3 className="note-card__title" dir="auto">
        {note.title}
      </h3>

      {hasText ? (
        <p className="note-card__text" dir="auto">
          {note.text}
        </p>
      ) : (
        <p className="note-card__text note-card__text--empty" dir="auto">
          فقط یک عنوان؛ بدون توضیح اضافه.
        </p>
      )}

      <span className="note-card__more" aria-hidden="true">
        خواندن یادداشت
        <ArrowLeftIcon />
      </span>

      {/* This transparent button makes the whole card clickable without
          nesting the delete button inside another interactive element. */}
      <button
        type="button"
        className="note-card__hitarea"
        onClick={() => onOpen(note.id)}
        aria-label={`خواندن یادداشت «${note.title}»`}
      />
    </article>
  );
}
