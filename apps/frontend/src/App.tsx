import { Navigate, Route, Routes } from "react-router";
import { DatabaseSection } from "@/features/database/DatabaseSection";
import { DesignView } from "@/features/database/DesignView";
import { QueryView } from "@/features/database/QueryView";
import { LogicPage } from "@/features/logic/LogicPage";

export function App() {
  return (
    <Routes>
      <Route element={<LogicPage />} path="/" />
      <Route element={<DatabaseSection />} path="/database">
        <Route element={<Navigate replace to="design" />} index />
        <Route element={<DesignView />} path="design" />
        <Route element={<QueryView />} path="query" />
      </Route>
      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  );
}
