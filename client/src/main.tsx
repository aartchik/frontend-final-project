import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";
import "./styles.css";
const BookList = lazy(() =>
  import("./pages/BookList").then((m) => ({ default: m.BookList })),
);
const BookDetails = lazy(() =>
  import("./pages/BookDetails").then((m) => ({ default: m.BookDetails })),
);
const NewBook = lazy(() =>
  import("./pages/BookEditor").then((m) => ({ default: m.NewBook })),
);
const EditBook = lazy(() =>
  import("./pages/BookEditor").then((m) => ({ default: m.EditBook })),
);
function App() {
  const location = useLocation();
  const message: unknown = location.state?.message;
  return (
    <main>
      {typeof message === "string" && (
        <p role="status" className="success">
          {message}
        </p>
      )}
      <Suspense fallback={<p role="status">Загрузка страницы…</p>}>
        <Routes>
          <Route path="/" element={<Navigate to="/books" replace />} />
          <Route path="/books" element={<BookList />} />
          <Route path="/books/new" element={<NewBook />} />
          <Route path="/books/:id" element={<BookDetails />} />
          <Route path="/books/:id/edit" element={<EditBook />} />
          <Route
            path="*"
            element={
              <>
                <h1>Страница не найдена</h1>
                <Link to="/books">К списку книг</Link>
              </>
            }
          />
        </Routes>
      </Suspense>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
