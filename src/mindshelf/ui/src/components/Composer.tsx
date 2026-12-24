import {
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import toast from "react-hot-toast";
import { addNote, getErrorMessage } from "../api";
import { formatNumber } from "../utils";
import { PlusIcon, SparkleIcon } from "./Icons";

export const TITLE_MAX_LENGTH = 50;
export const TEXT_MAX_LENGTH = 225;

interface ComposerProps {
  titleInputRef: RefObject<HTMLInputElement | null>;
  /** Refreshes the shelf after a successful add. Resolves to whether it worked. */
  onCreated: () => Promise<boolean>;
}

interface FieldErrors {
  title?: string;
  text?: string;
}

export function Composer({ titleInputRef, onCreated }: ComposerProps) {
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): FieldErrors => {
    const nextErrors: FieldErrors = {};
    const cleanTitle = title.trim();
    const cleanText = text.trim();

    if (!cleanTitle) {
      nextErrors.title = "برای یادداشت یک عنوان کوتاه بنویس.";
    } else if (cleanTitle.length > TITLE_MAX_LENGTH) {
      nextErrors.title = `عنوان باید حداکثر ${formatNumber(TITLE_MAX_LENGTH)} کاراکتر باشه.`;
    }

    if (cleanText.length > TEXT_MAX_LENGTH) {
      nextErrors.text = `متن باید حداکثر ${formatNumber(TEXT_MAX_LENGTH)} کاراکتر باشه.`;
    }

    return nextErrors;
  };

  const handleTitleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      textAreaRef.current?.focus();
    }
  };

  const handleTextKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.title) titleInputRef.current?.focus();
      else textAreaRef.current?.focus();
      return;
    }

    const cleanTitle = title.trim();
    const cleanText = text.trim();

    setIsSubmitting(true);
    setErrors({});

    try {
      // Always send text (even as an empty string): the FastAPI handler strips
      // it, and an omitted optional value is not handled gracefully by all
      // versions of the backend.
      await addNote({ title: cleanTitle, text: cleanText });
      setTitle("");
      setText("");

      const refreshed = await onCreated();
      if (refreshed) {
        toast.success("ایده‌ت روی قفسه نشست.");
      } else {
        toast.success("یادداشت ذخیره شد.", { id: "note-saved" });
      }
    } catch (cause) {
      toast.error(getErrorMessage(cause), { id: "add-note-error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="composer" id="composer" aria-labelledby="composer-title">
      <div className="composer__header">
        <span className="composer__kicker">
          <SparkleIcon />
          ایده‌ی تازه
        </span>
        <h2 id="composer-title">چی توی ذهنته؟</h2>
        <p>همین‌جا بنویسش تا روی قفسه جا بگیره.</p>
      </div>

      <form className="composer__form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <div className="field__label-row">
            <label className="field__label" htmlFor="note-title">
              عنوان ایده
            </label>
            <span className="field__tag">الزامی</span>
          </div>
          <input
            ref={titleInputRef}
            id="note-title"
            name="title"
            className={`field__control${errors.title ? " field__control--invalid" : ""}`}
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (errors.title) setErrors((current) => ({ ...current, title: undefined }));
            }}
            onKeyDown={handleTitleKeyDown}
            placeholder="مثلاً: کتاب‌هایی که باید بخونم"
            maxLength={TITLE_MAX_LENGTH}
            autoComplete="off"
            dir="auto"
            required
            aria-invalid={Boolean(errors.title)}
            aria-describedby="title-meta"
          />
          <div className="field__meta" id="title-meta">
            <span className="field__error" role={errors.title ? "alert" : undefined}>
              {errors.title}
            </span>
            <span
              className={`field__count${title.length >= TITLE_MAX_LENGTH ? " field__count--limit" : ""}`}
              aria-label={`${formatNumber(title.length)} از ${formatNumber(TITLE_MAX_LENGTH)} کاراکتر`}
            >
              {formatNumber(title.length)} از {formatNumber(TITLE_MAX_LENGTH)}
            </span>
          </div>
        </div>

        <div className="field">
          <div className="field__label-row">
            <label className="field__label" htmlFor="note-text">
              متن یادداشت
            </label>
            <span className="field__tag field__tag--quiet">اختیاری</span>
          </div>
          <textarea
            ref={textAreaRef}
            id="note-text"
            name="text"
            className={`field__control field__control--textarea${errors.text ? " field__control--invalid" : ""}`}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (errors.text) setErrors((current) => ({ ...current, text: undefined }));
            }}
            onKeyDown={handleTextKeyDown}
            placeholder="چند خط درباره‌اش بنویس؛ هر چیزی که بعداً کمکت می‌کنه."
            rows={4}
            maxLength={TEXT_MAX_LENGTH}
            dir="auto"
            aria-invalid={Boolean(errors.text)}
            aria-describedby="text-meta"
          />
          <div className="field__meta" id="text-meta">
            <span className="field__error" role={errors.text ? "alert" : undefined}>
              {errors.text}
            </span>
            <span
              className={`field__count${text.length >= TEXT_MAX_LENGTH ? " field__count--limit" : ""}`}
              aria-label={`${formatNumber(text.length)} از ${formatNumber(TEXT_MAX_LENGTH)} کاراکتر`}
            >
              {formatNumber(text.length)} از {formatNumber(TEXT_MAX_LENGTH)}
            </span>
          </div>
        </div>

        <button
          className="composer__submit"
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <span className="spinner" aria-hidden="true" />
              <span>در حال گذاشتن روی قفسه…</span>
            </>
          ) : (
            <>
              <span>ذخیره روی قفسه</span>
              <span className="composer__submit-icon" aria-hidden="true">
                <PlusIcon />
              </span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
