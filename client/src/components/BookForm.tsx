import { z } from "zod";
import { ApiError } from "../api";
import { useState } from "react";
import type { FormEvent } from "react";
import { statuses, bookDraftSchema } from "../../../shared/book";
import type { BookDraft, Status, FieldErrors } from "../../../shared/book";
interface Props {
  initial?: BookDraft;
  onSave: (draft: BookDraft) => Promise<void>;
}
export function BookForm({ initial, onSave }: Props) {
  const [draft, setDraft] = useState<BookDraft>(
    initial ?? { title: "", author: "", status: "planned", note: "" },
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setFieldErrors({});
    const parsed = bookDraftSchema.safeParse(draft);
    if (!parsed.success) {
      setFieldErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
    } catch (e) {
      if (e instanceof ApiError) setFieldErrors(e.fieldErrors ?? {});
      setError(e instanceof Error ? e.message : "Не удалось сохранить книгу.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <form noValidate onSubmit={submit}>
      <fieldset disabled={saving}>
        <label>
          Название
          <input
            required
            maxLength={120}
            aria-invalid={Boolean(fieldErrors.title?.length)}
            aria-describedby={fieldErrors.title?.length ? "title-error" : undefined}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </label>
        {fieldErrors.title?.length ? (
          <p id="title-error" role="alert">{fieldErrors.title.join(" ")}</p>
        ) : null}
        <label>
          Автор
          <input
            required
            maxLength={120}
            aria-invalid={Boolean(fieldErrors.author?.length)}
            aria-describedby={fieldErrors.author?.length ? "author-error" : undefined}
            value={draft.author}
            onChange={(e) => setDraft({ ...draft, author: e.target.value })}
          />
        </label>
        {fieldErrors.author?.length ? (
          <p id="author-error" role="alert">{fieldErrors.author.join(" ")}</p>
        ) : null}
        <label>
          Статус
          <select
            aria-invalid={Boolean(fieldErrors.status?.length)}
            aria-describedby={fieldErrors.status?.length ? "status-error" : undefined}
            value={draft.status}
            onChange={(e) =>
              setDraft({ ...draft, status: e.target.value as Status })
            }
          >
            {Object.entries(statuses).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {fieldErrors.status?.length ? (
          <p id="status-error" role="alert">{fieldErrors.status.join(" ")}</p>
        ) : null}
        <label>
          Заметка
          <textarea
            maxLength={500}
            rows={4}
            aria-invalid={Boolean(fieldErrors.note?.length)}
            aria-describedby={fieldErrors.note?.length ? "note-error" : undefined}
            value={draft.note}
            onChange={(e) => setDraft({ ...draft, note: e.target.value })}
          />
        </label>
        {fieldErrors.note?.length ? (
          <p id="note-error" role="alert">{fieldErrors.note.join(" ")}</p>
        ) : null}
        <button type="submit">{saving ? "Сохранение…" : "Сохранить"}</button>
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
