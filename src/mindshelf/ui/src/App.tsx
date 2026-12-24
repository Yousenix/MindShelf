import { useCallback, useRef, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  ApiError,
  deleteNote,
  getErrorMessage,
  type Note,
} from "./api";
import { Composer } from "./components/Composer";
import { ConfirmDeleteDialog } from "./components/ConfirmDeleteDialog";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { BrandMark } from "./components/Icons";
import { Library } from "./components/Library";
import { NoteDetailDialog } from "./components/NoteDetailDialog";
import { useNotes } from "./hooks/useNotes";
import { prefersReducedMotion } from "./utils";

export function App() {
  const { notes, status, error, isRefreshing, refresh, removeLocalNote } =
    useNotes();
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [detailNote, setDetailNote] = useState<Note | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCreated = useCallback(async (): Promise<boolean> => {
    // Make sure a brand-new idea is visible, even if the user had an active
    // search filter when they submitted it.
    setQuery("");
    return refresh();
  }, [refresh]);

  const handleManualRefresh = async () => {
    if (status === "loading" || isRefreshing) return;
    const refreshed = await refresh();
    if (refreshed) {
      toast.success("قفسه به‌روز شد.", { id: "manual-refresh" });
    }
  };

  const handleRequestDelete = (note: Note) => {
    setIsDetailOpen(false);
    setDeleteTarget(note);
  };

  const handleOpenNote = (id: number) => {
    const note = notes.find((item) => item.id === id);
    if (!note) return;
    setDetailNote(note);
    setIsDetailOpen(true);
  };

  const handleCancelDelete = () => {
    if (!isDeleting) setDeleteTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    const target = deleteTarget;
    setIsDeleting(true);

    try {
      await deleteNote(target.id);
      removeLocalNote(target.id);
      setDeleteTarget(null);

      const refreshed = await refresh();
      if (refreshed) {
        toast.success("یادداشت از قفسه برداشته شد.");
      } else {
        toast.success("یادداشت حذف شد.", { id: "note-deleted" });
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 404) {
        // PATCH /delete/{id} says 404 when the note is already gone. Treat
        // that as "already removed" and bring the local shelf back in sync.
        removeLocalNote(target.id);
        setDeleteTarget(null);
        const refreshed = await refresh();
        if (refreshed) {
          toast.error("این یادداشت از قبل روی قفسه نبود.", {
            id: "delete-note-not-found",
          });
        }
        return;
      }
      toast.error(getErrorMessage(cause), { id: "delete-note-error" });
    } finally {
      setIsDeleting(false);
    }
  };

  const focusComposer = () => {
    titleInputRef.current?.focus({ preventScroll: true });
    document.getElementById("composer")?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <div className="site" id="top">
      <div className="site__inner">
        <Header />

        <main>
          <Hero noteCount={status === "ready" ? notes.length : null} />

          <div className="workspace">
            <Composer titleInputRef={titleInputRef} onCreated={handleCreated} />

            <Library
              notes={notes}
              status={status}
              error={error}
              isRefreshing={isRefreshing}
              query={query}
              onQueryChange={setQuery}
              onRefresh={handleManualRefresh}
              onOpenNote={handleOpenNote}
              onDeleteNote={setDeleteTarget}
              onWriteFirst={focusComposer}
            />
          </div>
        </main>

        <footer className="site-footer">
          <div className="site-footer__brand">
            <BrandMark />
            <span lang="en" dir="ltr">
              MindShelf
            </span>
          </div>
          <p>ایده‌هات رو مرتب نگه دار؛ بقیه‌اش رو بسپار به قفسه.</p>
          <span className="site-footer__note">ساده، شخصی، مال خودت</span>
        </footer>
      </div>

      {detailNote ? (
        <NoteDetailDialog
          key={detailNote.id}
          open={isDetailOpen}
          noteId={detailNote.id}
          initialNote={detailNote}
          onClose={() => setIsDetailOpen(false)}
          onRequestDelete={handleRequestDelete}
        />
      ) : null}

      <ConfirmDeleteDialog
        note={deleteTarget}
        isDeleting={isDeleting}
        onCancel={handleCancelDelete}
        onConfirm={() => {
          void handleConfirmDelete();
        }}
      />

      <Toaster
        position="bottom-center"
        gutter={10}
        containerStyle={{ bottom: 24 }}
        toastOptions={{
          duration: 3600,
          style: {
            background: "#173d32",
            color: "#fff9ec",
            border: "1px solid rgba(255, 255, 255, 0.09)",
            borderRadius: "16px",
            padding: "12px 16px",
            fontSize: "13px",
            fontFamily:
              '"Vazirmatn", "Segoe UI", Tahoma, sans-serif',
            fontWeight: 500,
            lineHeight: 1.8,
            direction: "rtl",
            maxWidth: "min(440px, calc(100vw - 32px))",
            boxShadow: "0 20px 42px -18px rgba(10, 36, 27, 0.55)",
            wordBreak: "break-word",
          },
          success: {
            duration: 3000,
            iconTheme: { primary: "#f1c56c", secondary: "#173d32" },
          },
          error: {
            duration: 4600,
            iconTheme: { primary: "#ffb49f", secondary: "#642d24" },
          },
        }}
      />
    </div>
  );
}

export default App;
