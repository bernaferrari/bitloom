import { projectsReady } from "./state/boot";
import { installTheme } from "./state/theme";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import "./inlineLayout.css";
import "./workspacePolish.css";
import "./learningPolish.css";
import "./theme.css";
import "./state/storage";
import "./i18n-fr";
import "./i18n-hi";
import "./i18n-zh-TW";
import "./i18n-zh-CN";
import { App, initializeApp } from "./App";
import { startFirstVisit } from "./state/starter";

installTheme();
void projectsReady.then(() => {
  startFirstVisit();
  initializeApp();
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});

if (import.meta.env.PROD && location.protocol !== "file:" && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const worker = navigator.serviceWorker;
    if (!worker.controller) {
      worker.addEventListener("controllerchange", () => {
        const assets = new URL("./assets/", location.href).href;
        // A dynamic import may start before claim and finish afterwards. A
        // one-time resource snapshot misses that request in both caches.
        const claimedAt = performance.now();
        const observer = new PerformanceObserver((list) => {
          const urls = list.getEntries()
            .filter((entry) => entry.startTime <= claimedAt && entry.name.startsWith(assets))
            .map((entry) => entry.name);
          if (urls.length) worker.controller?.postMessage({ type: "cache-visited", urls });
        });
        observer.observe({ type: "resource", buffered: true });
        window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
      }, { once: true });
    }
    void worker.register("./sw.js").catch(() => {});
  });
}
