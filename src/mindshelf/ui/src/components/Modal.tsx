import {
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name for the dialog. */
  label: string;
  className?: string;
  dismissible?: boolean;
  children: ReactNode;
}

/**
 * A thin wrapper around the native <dialog> element. The browser provides the
 * focus trap, Escape handling, inert background, and the top-layer backdrop.
 */
export function Modal({
  open,
  onClose,
  label,
  className,
  dismissible = true,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
      const preferred = dialog.querySelector<HTMLElement>("[data-autofocus]");
      const firstFocusable = dialog.querySelector<HTMLElement>(
        'button:not([disabled]), [href], input, textarea, [tabindex]:not([tabindex="-1"])',
      );
      (preferred ?? firstFocusable)?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (dismissible && event.target === event.currentTarget) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`modal${className ? ` ${className}` : ""}`}
      aria-label={label}
      onCancel={(event) => {
        if (!dismissible) event.preventDefault();
      }}
      onClose={() => {
        if (open) onClose();
      }}
      onClick={handleBackdropClick}
    >
      {open ? <div className="modal__card">{children}</div> : null}
    </dialog>
  );
}
