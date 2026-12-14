import { z } from "zod";
export const statuses = {
  planned: "Хочу прочитать",
  reading: "Читаю",
  finished: "Прочитано",
} as const;
export type Status = keyof typeof statuses;
export interface Book extends BookDraft {
  id: string;
}
const requiredText = (label: string) =>
  z
    .string({ error: `Укажите ${label}.` })
    .max(120, "Не более 120 символов.")
    .refine((value) => value.trim().length > 0, `Укажите ${label}.`);
export const bookDraftSchema = z.object({
  title: requiredText("название"),
  author: requiredText("автора"),
  status: z.enum(["planned", "reading", "finished"], {
    error: "Выберите допустимый статус.",
  }),
  note: z.string({ error: "Заметка должна быть строкой." })
    .max(500, "Не более 500 символов."),
});
export type BookDraft = z.infer<typeof bookDraftSchema>;
export type FieldErrors = Partial<Record<keyof BookDraft, string[]>>;
export interface ApiErrorBody {
  message: string;
  fieldErrors?: FieldErrors;
}
export interface BookQuery {
  q?: string;
  status?: Status;
}
export function isStatus(value: unknown): value is Status {
  return typeof value === "string" && Object.hasOwn(statuses, value);
}
export const demoBooks: Book[] = [
  {
    id: "1",
    title: "Маленький принц",
    author: "Антуан де Сент-Экзюпери",
    status: "finished",
    note: "Книга о дружбе и ответственности.",
  },
  {
    id: "2",
    title: "Норвежский лес",
    author: "Харуки Мураками",
    status: "reading",
    note: "Читаю по вечерам.",
  },
  {
    id: "3",
    title: "Вино из одуванчиков",
    author: "Рэй Брэдбери",
    status: "planned",
    note: "Хочу прочитать летом.",
  },
  {
    id: "4",
    title: "Цветы для Элджернона",
    author: "Дэниел Киз",
    status: "finished",
    note: "",
  },
];
