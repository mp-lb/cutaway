import { Link, Navigate, Route, Routes } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { PageNotFound } from "@/components/ui-states/page-not-found";
import { DesignView } from "@/features/database/DesignView";
import { QueryView } from "@/features/database/QueryView";
import { AppLayout } from "./AppLayout";

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* AppLayout renders the logic page itself, so it can stay mounted. */}
        <Route element={null} path="/" />
        <Route path="/database">
          <Route element={<Navigate replace to="design" />} index />
          <Route element={<DesignView />} path="design" />
          <Route element={<QueryView />} path="query" />
        </Route>
      </Route>
      <Route
        element={
          <PageNotFound
            action={
              <Link className={buttonVariants()} to="/">
                Go home
              </Link>
            }
          />
        }
        path="*"
      />
    </Routes>
  );
}
