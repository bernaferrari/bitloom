/* @refresh reload */
import { render } from "solid-js/web";
import { Router, Route } from "@solidjs/router";
import { App } from "./App";
import { HomePage } from "./pages/HomePage";
import { ProjectPage } from "./pages/ProjectPage";
import { QuizPage } from "./pages/QuizPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import "@signal-foundry/ui/styles.css";
import "./index.css";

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
