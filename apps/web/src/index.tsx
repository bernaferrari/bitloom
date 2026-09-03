/* @refresh reload */
import { render } from "solid-js/web";
import { Router, Route } from "@solidjs/router";
import { lazy } from "solid-js";
import { App } from "./App";
import { applyPlayerBrandMetadata } from "./lib/brand";
import { configuredLocale } from "./lib/i18n";
import "@signal-foundry/ui/styles.css";
import "./index.css";

applyPlayerBrandMetadata(document, configuredLocale());

const HomePage = lazy(() =>
  import("./pages/HomePage").then((module) => ({ default: module.HomePage })),
);
const ProjectPage = lazy(() =>
  import("./pages/ProjectPage").then((module) => ({ default: module.ProjectPage })),
);
const QuizPage = lazy(() =>
  import("./pages/QuizPage").then((module) => ({ default: module.QuizPage })),
);
const AnalyticsPage = lazy(() =>
  import("./pages/AnalyticsPage").then((module) => ({ default: module.AnalyticsPage })),
);

const root = document.getElementById("root");
if (!root) throw new Error("Root element #root not found");

render(
  () => (
    <Router root={App}>
      <Route path="/project/:projectId" component={ProjectPage} />
      <Route path="/analytics" component={AnalyticsPage} />
      <Route path="/quiz" component={QuizPage} />
      <Route path="/" component={HomePage} />
    </Router>
  ),
  root,
);
