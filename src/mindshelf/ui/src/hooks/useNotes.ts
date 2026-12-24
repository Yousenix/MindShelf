import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  getErrorMessage,
  isAbortError,
  listNotes,
  type Note,
} from "../api";

export type NotesStatus = "loading" | "ready" | "error";

export interface UseNotesResult {
  notes: Note[];
  status: NotesStatus;
  error: string | null;
  isRefreshing: boolean;
  refresh: () => Promise<boolean>;
  removeLocalNote: (id: number) => void;
}

/**
 * Owns the list request. A refresh keeps the previous notes on screen while
 * fetching, and a failed refresh is reported with a toast instead of wiping
 * a perfectly good shelf.
 */
export function useNotes(): UseNotesResult {
  const [notes, setNotes] = useState<Note[]>([]);
  const [status, setStatus] = useState<NotesStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const controllerRef = useRef<AbortController | null>(null);
  const hasLoadedRef = useRef(false);

  const refresh = useCallback(async (): Promise<boolean> => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    const isInitialLoad = !hasLoadedRef.current;
    if (isInitialLoad) {
      setStatus("loading");
      setError(null);
    } else {
      setIsRefreshing(true);
    }

    try {
      const latestNotes = await listNotes(controller.signal);
      if (controller.signal.aborted) return false;

      latestNotes.sort((a, b) => b.id - a.id);
      setNotes(latestNotes);
      setError(null);
      setStatus("ready");
      hasLoadedRef.current = true;
      return true;
    } catch (cause) {
      if (controller.signal.aborted || isAbortError(cause)) return false;

      const message = getErrorMessage(cause);
      setError(message);
      if (!hasLoadedRef.current) {
        setStatus("error");
      } else {
        toast.error(message, { id: "notes-refresh-error" });
      }
      return false;
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setIsRefreshing(false);
      }
    }
  }, []);

  const removeLocalNote = useCallback((id: number) => {
    setNotes((current) => current.filter((note) => note.id !== id));
  }, []);

  useEffect(() => {
    void refresh();
    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, [refresh]);

  return { notes, status, error, isRefreshing, refresh, removeLocalNote };
}
