import type { Book, BookDraft, FieldErrors } from "../../shared/book";
const baseUrl = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");
export class ApiError extends Error {
  constructor(
    message: string,
    public fieldErrors?: FieldErrors,
  ) {
    super(message);
  }
}
async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${url}`, options);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new Error("Нет связи с сервером. Попробуйте ещё раз.");
  }
  if (!response.ok) {
    let fieldErrors: FieldErrors | undefined;
    let message = `Ошибка запроса (${response.status}).`;
    try {
      const data: unknown = await response.json();
      if (
        data &&
        typeof data === "object" &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        message = data.message;
        if ("fieldErrors" in data && data.fieldErrors && typeof data.fieldErrors === "object") {
          fieldErrors = {};
          for (const key of ["title", "author", "status", "note"] as const) {
            const errors = (data.fieldErrors as Record<string, unknown>)[key];
            if (Array.isArray(errors) && errors.every((item) => typeof item === "string"))
              fieldErrors[key] = errors;
          }
        }
      }
    } catch {}
    throw new ApiError(message, fieldErrors);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
export const api = {
  list: (query: string, signal: AbortSignal) =>
    request<Book[]>(`/books${query ? `?${query}` : ""}`, { signal }),
  get: (id: string, signal: AbortSignal) =>
    request<Book>(`/books/${encodeURIComponent(id)}`, { signal }),
  save: (draft: BookDraft, id?: string) =>
    request<Book>(id ? `/books/${encodeURIComponent(id)}` : "/books", {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    }),
  remove: (id: string) =>
    request<void>(`/books/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
