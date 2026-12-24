export interface Note {
  id: number;
  title: string;
  text: string | null;
}

export interface NewNote {
  title: string;
  text: string;
}

export class ApiError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const API_BASE = "/api";

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "یه مشکلی پیش اومد. لطفاً دوباره امتحان کن.";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readErrorDetail(payload: unknown): string | null {
  if (!isRecord(payload)) return null;

  if (typeof payload.detail === "string" && payload.detail.trim()) {
    return payload.detail.trim();
  }

  // FastAPI's 422 response contains an array of validation errors.
  if (Array.isArray(payload.detail)) {
    const first = payload.detail[0];
    if (isRecord(first) && typeof first.msg === "string") return first.msg;
  }

  return null;
}

function toNote(value: unknown): Note {
  if (!isRecord(value)) {
    throw new ApiError("پاسخ غیرمنتظره‌ای از سرور دریافت شد.", null);
  }

  const { id, title, text = null } = value;
  if (
    typeof id !== "number" ||
    !Number.isFinite(id) ||
    typeof title !== "string" ||
    (text !== null && typeof text !== "string")
  ) {
    throw new ApiError("ساختار یادداشت دریافتی با API هم‌خوانی نداشت.", null);
  }

  return { id, title, text };
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body !== undefined) headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError(
      "ارتباط با سرور MindShelf برقرار نشد. مطمئن شو API در حال اجراست.",
      null,
    );
  }

  const raw = await response.text();
  let payload: unknown = undefined;
  if (raw) {
    try {
      payload = JSON.parse(raw) as unknown;
    } catch {
      if (response.ok) {
        throw new ApiError("پاسخ نامعتبری از سرور دریافت شد.", response.status);
      }
    }
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new ApiError("این یادداشت روی قفسه پیدا نشد.", 404);
    }
    if (response.status === 422) {
      throw new ApiError(
        "اطلاعات واردشده با قوانین سرور هم‌خوانی نداره. فیلدها رو بررسی کن.",
        422,
      );
    }
    if (response.status >= 500) {
      throw new ApiError(
        "سرور MindShelf فعلاً در دسترس نیست. کمی بعد دوباره امتحان کن.",
        response.status,
      );
    }

    throw new ApiError(
      readErrorDetail(payload) ?? "درخواست انجام نشد. لطفاً دوباره امتحان کن.",
      response.status,
    );
  }

  return payload as T;
}

/** GET /list */
export async function listNotes(signal?: AbortSignal): Promise<Note[]> {
  const payload = await request<unknown>("/list", { signal });
  if (!Array.isArray(payload)) {
    throw new ApiError("فهرست یادداشت‌ها با فرمت مورد انتظار دریافت نشد.", null);
  }
  return payload.map(toNote);
}

/** GET /get/{id} */
export async function getNote(id: number, signal?: AbortSignal): Promise<Note> {
  const payload = await request<unknown>(`/get/${encodeURIComponent(String(id))}`, {
    signal,
  });
  return toNote(payload);
}

/** POST /add */
export async function addNote(input: NewNote): Promise<void> {
  await request<unknown>("/add", {
    method: "POST",
    body: JSON.stringify({ title: input.title, text: input.text }),
  });
}

/** PATCH /delete/{id} */
export async function deleteNote(id: number): Promise<void> {
  await request<unknown>(`/delete/${encodeURIComponent(String(id))}`, {
    method: "PATCH",
  });
}
