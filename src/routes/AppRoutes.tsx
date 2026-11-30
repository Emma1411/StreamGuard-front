import { Route, Routes } from "react-router-dom";
import { MainLayout } from "@/layouts/MainLayout";
import BenchmarksPage from "@/pages/BenchmarksPage";
import ComptePage from "@/pages/ComptePage";
import DirectPage from "@/pages/DirectPage";
import FiabilitePage from "@/pages/FiabilitePage";
import PipelinePage from "@/pages/PipelinePage";
import PlaceholderPage from "@/pages/PlaceholderPage";

import { PATHS } from "./paths";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={PATHS.direct} element={<DirectPage />} />
        <Route path={PATHS.compte} element={<ComptePage />} />
        <Route path={PATHS.pipeline} element={<PipelinePage />} />
        <Route path={PATHS.fiabilite} element={<FiabilitePage />} />
        <Route path={PATHS.benchmarks} element={<BenchmarksPage />} />
        <Route path="*" element={<PlaceholderPage title="Page introuvable" />} />
      </Route>
    </Routes>
  );
}