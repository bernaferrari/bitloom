import "./state/boot";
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
import { App } from "./App";
import { startFirstVisit } from "./state/starter";

installTheme();
startFirstVisit();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("./sw.js").catch(() => {}),
  );
}
