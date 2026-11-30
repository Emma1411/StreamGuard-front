import { NavLink } from "react-router-dom";

import logoMark from "@/assets/logo/logo-mark.svg";
import { NAV_ITEMS } from "@/data/navigation";
import { PATHS } from "@/routes/paths";
import { cn } from "@/utils/cn";

import styles from "./Navbar.module.css";

export function Navbar() {
  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <NavLink to={PATHS.direct} className={styles.brand} aria-label="StreamGuard, accueil">
          <img src={logoMark} alt="" width={36} height={36} />
          <span className={styles.brandText}>
            <strong>StreamGuard</strong>
            <span>Pipeline de détection de fraude</span>
          </span>
        </NavLink>
        <nav className={styles.tabs} aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === PATHS.direct}
              className={({ isActive }) => cn(styles.tab, isActive && styles.active)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}