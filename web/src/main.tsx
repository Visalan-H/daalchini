import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("no #root in the document");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Register the service worker so the app installs and opens offline.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // No service worker, no problem. The app still works online.
    });
  });
}
