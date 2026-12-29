import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import EvaluatorPage from "./pages/EvaluatorPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/evaluator" element={<EvaluatorPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
