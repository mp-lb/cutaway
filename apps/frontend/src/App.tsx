import { Navigate, Route, Routes } from "react-router";
import { DesignView } from "@/features/database/DesignView";
import { QueryView } from "@/features/database/QueryView";
import { WithDatabase } from "@/features/database/WithDatabase";
import { LogicPage } from "@/features/logic/LogicPage";

export function App() {
  return (
    <Routes>
      <Route element={<WithDatabase />}>
        <Route element={<LogicPage />} path="/" />
        <Route path="/database">
          <Route element={<Navigate replace to="design" />} index />
          <Route element={<DesignView />} path="design" />
          <Route element={<QueryView />} path="query" />
        </Route>
      </Route>
      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  );
}
