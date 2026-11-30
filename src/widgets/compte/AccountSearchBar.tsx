import { RefreshCw, Search } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { SearchField } from "@/components/SearchField";
import { PROFILE_CYCLE } from "@/data/settings";

import styles from "./compte.module.css";

interface Props {
  accountId: string;
  loading: boolean;
  onSubmit: (id: string) => void;
  onRefresh: () => void;
}

export function AccountSearchBar({ accountId, loading, onSubmit, onRefresh }: Props) {
  const [value, setValue] = useState(accountId);

  useEffect(() => {
    setValue(accountId);
  }, [accountId]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(value.trim());
  };

  return (
    <Card>
      <form className={styles.searchRow} onSubmit={submit}>
        <SearchField
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Identifiant de compte haché (32 caractères hexadécimaux)"
          spellCheck={false}
          autoComplete="off"
          aria-label="Identifiant du compte"
          trailing={<Badge tone="primary">SHA-256 · 32 hex</Badge>}
        />
        <Button type="submit" variant="primary" icon={<Search size={16} />} disabled={!value.trim() || loading}>
          Afficher / Rechercher
        </Button>
        <Button
          icon={<RefreshCw size={16} />}
          aria-label="Rafraîchir"
          onClick={onRefresh}
          disabled={!accountId || loading}
        />
      </form>
      <p className={styles.note}>
        <span>Profil publié automatiquement toutes les {PROFILE_CYCLE} transactions du compte, ou à chaque alerte.</span>
        <span className="mono">Topic compacté : account.profile</span>
      </p>
    </Card>
  );
}