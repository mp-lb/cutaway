import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import "./index.css";
import { App } from "./App";
import { ThemeProvider } from "@/components/theme-provider";
import { FullScreenLoading } from "@/components/ui-states/full-screen-loading";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Suspense fallback={<FullScreenLoading label="Loading Cutaway" />}>
          <App />
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
