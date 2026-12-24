import { useEffect, useState } from "react";
import {
  getErrorMessage,
  getNote,
  isAbortError,
  type Note,
} from "../api";
import { formatNumber } from "../utils";
import {
  AlertCircleIcon,
  RefreshIcon,
  TrashIcon,
  XIcon,
} from "./Icons";
import { Modal } from "./Modal";

interface NoteDetailDialogProps {
  open: boolean;
  noteId: number;
  initialNote: Note;
  onClose: () => void;
  onRequestDelete: (note: Note) => void;
}

/**
 * Shows the cached card immediately, then calls GET /get/{id} so the open
 * note always reflects what is currently stored in the API.
 */
export function NoteDetailDialog({
  open,
  noteId,
  initialNote,
  onClose,
  onRequestDelete,
}: NoteDetailDialogProps) {
  const [note, setNote] = useState(initialNote);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    getNote(noteId, controller.signal)
      .then((freshNote) => {
        if (controller.signal.aborted) return;
        setNote(freshNote);
        setIsLoading(false);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted || isAbortError(cause)) return;
        setError(getErrorMessage(cause));
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [open, noteId, attempt]);

  const hasText = Boolean(note.text?.trim());

  return (
    <Modal
      open={open}
      onClose={onClose}
      label={`یادداشت «${note.title}»`}
      className="modal--detail"
    >
      <div className="note-detail" aria-busy={isLoading}>
        {isLoading ? <div className="note-detail__progress" aria-hidden="true" /> : null}

        <button
          type="button"
          className="modal__close"
          onClick={onClose}
          aria-label="بستن پنجره یادداشت"
          title="بستن"
          data-autofocus
        >
          <XIcon />
        </button>

        <div className="note-detail__kicker">
          <span className="note-detail__id">ایده {formatNumber(note.id)}</span>
          <span>{isLoading ? "در حال تازه‌سازی…" : "یادداشت روی قفسه"}</span>
        </div>

        {error ? (
          <div className="note-detail__error" role="alert">
            <div className="note-detail__error-icon">
              <AlertCircleIcon />
            </div>
            <h2>یادداشت باز نشد</h2>
            <p>{error}</p>
            <div className="modal__actions">
              <button type="button" className="button button--soft" onClick={onClose}>
                بستن
              </button>
              <button
                type="button"
                className="button button--primary"
                onClick={() => setAttempt((current) => current + 1)}
              >
                <RefreshIcon />
                دوباره امتحان کن
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="note-detail__title" dir="auto">
              {note.title}
            </h2>
            <div className="note-detail__rule" aria-hidden="true" />

            {hasText ? (
              <p
                className="note-detail__text"
                dir="auto"
                tabIndex={0}
                aria-label="متن یادداشت"
              >
                {note.text}
              </p>
            ) : (
              <p className="note-detail__empty">
                برای این یادداشت متنی نوشته نشده؛ فقط یک عنوان قشنگ روی قفسه
                نشسته.
              </p>
            )}

            <footer className="note-detail__footer">
              <button
                type="button"
                className="button button--ghost-danger"
                onClick={() => onRequestDelete(note)}
              >
                <TrashIcon />
                حذف از قفسه
              </button>
              <button
                type="button"
                className="button button--primary"
                onClick={onClose}
              >
                بستن
              </button>
            </footer>
          </>
        )}
      </div>
    </Modal>
  );
}
