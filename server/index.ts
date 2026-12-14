import { createApp } from "./app";
const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? 3001);
createApp().listen(port, host, () =>
  console.log(`Приложение и API: http://${host}:${port}`),
);
