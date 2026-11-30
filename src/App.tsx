import { useAlertStream } from "@/hooks/useAlertStream";
import { useStatsPolling } from "@/hooks/useStatsPolling";
import AppRoutes from "@/routes/AppRoutes";

export default function App() {
  // le flux SSE et le polling restent actifs pendant la navigation entre les pages
  useAlertStream();
  useStatsPolling();

  return <AppRoutes />;
}