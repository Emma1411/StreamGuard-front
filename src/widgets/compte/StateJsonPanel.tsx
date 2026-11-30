import { CodeBlock } from "@/components/CodeBlock";
import type { Profile } from "@/interfaces";

export function StateJsonPanel({ profile }: { profile: Profile }) {
  return (
    <CodeBlock
      collapsible
      title="Profil publié (topic account.profile)"
      subtitle="Valeur lue dans la table en mémoire de l'API"
      code={JSON.stringify(profile, null, 2)}
    />
  );
}