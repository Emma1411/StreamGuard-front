import { Outlet } from "react-router-dom";

import { DemoBanner } from "@/components/DemoBanner";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useAppSelector } from "@/hooks/redux";

import { Footer } from "./Footer";
import styles from "./MainLayout.module.css";
import { Navbar } from "./Navbar";

export function MainLayout() {
  const apiError = useAppSelector((state) => state.stats.error);

  return (
    <div className={styles.shell}>
      <Navbar />
      <main className={styles.main}>
        <DemoBanner />
        {apiError && (
          <ErrorBanner
            message="API injoignable : les valeurs affichées peuvent être périmées."
            detail={apiError}
          />
        )}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}