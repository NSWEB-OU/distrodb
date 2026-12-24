import { GlossaryBadge } from "./glossary-badge";

/** Badges for a list of terms, or for a CMS value like "apt / deb, flatpak". */
export function GlossaryTerms({ value }: { value: string | string[] | null }) {
  const tokens = Array.isArray(value) ? value : (value ?? "").split(/[,/]+/);
  const terms = [...new Set(tokens.map((token) => token.trim()).filter(Boolean))];

  if (terms.length === 0) return "—";
  return (
    <span className="-my-0.5 flex flex-wrap gap-1.5">
      {terms.map((term) => (
        <GlossaryBadge key={term} label={term} />
      ))}
    </span>
  );
}
