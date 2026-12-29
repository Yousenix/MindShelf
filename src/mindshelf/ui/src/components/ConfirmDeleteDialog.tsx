import type { Note } from "../api";
import { TrashIcon } from "./Icons";
import { Modal } from "./Modal";

interface ConfirmDeleteDialogProps {
  note: Note | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({
  note,
  isDeleting,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  return (
    <Modal
      open={note !== null}
      onClose={onCancel}
      label="تأیید حذف یادداشت"
      className="modal--confirm"
      dismissible={!isDeleting}
    >
      {note ? (
        <div className="confirm-dialog">
          <div className="confirm-dialog__icon" aria-hidden="true">
            <TrashIcon />
          </div>
          <h2 id="delete-dialog-title">از قفسه برش داریم؟</h2>
          <p>
            یادداشت{" "}
            <strong dir="auto">«{note.title}»</strong> برای همیشه حذف می‌شه و
            دیگه نمی‌تونی پیداش کنی.
          </p>
          <div className="modal__actions">
            <button
              type="button"
              className="button button--soft"
              onClick={onCancel}
              disabled={isDeleting}
              data-autofocus
            >
              نه، نگهش دار
            </button>
            <button
              type="button"
              className="button button--danger"
              onClick={onConfirm}
              disabled={isDeleting}
              aria-busy={isDeleting}
            >
              {isDeleting ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  در حال حذف…
                </>
              ) : (
                <>
                  <TrashIcon />
                  بله، حذف کن
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
