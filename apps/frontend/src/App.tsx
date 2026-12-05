import { Navigate, Route, Routes } from "react-router";
import { DatabasePage } from "@/features/database/DatabasePage";
import { LogicPage } from "@/features/logic/LogicPage";

export function App() {
  return (
    <Routes>
      <Route element={<LogicPage />} path="/" />
      <Route element={<DatabasePage />} path="/database" />
      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  );
}
