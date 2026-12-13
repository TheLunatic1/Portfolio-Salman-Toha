import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// The admin panel is a separate, lazily loaded page so visitors never download it.
const isAdminRoute = window.location.pathname.replace(/\/+$/, "") === "/admin";
const Admin = isAdminRoute ? lazy(() => import("./admin/Admin.jsx")) : null;

const container = document.getElementById("root");
// The container starts with a plain-HTML summary for search engines (see
// dev/seo-fallback.js). It is not part of the admin page, so clear it there.
if (isAdminRoute) container.replaceChildren();

createRoot(container).render(
  <StrictMode>
    {Admin ? (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>
);
