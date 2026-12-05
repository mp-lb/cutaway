import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type NameFieldProps = {
  id?: string;
  label: string;
  value: string;
  className?: string;
  /** Returns a message when the new name is refused. */
  onCommit: (name: string) => string | undefined;
};

/**
 * A name input that only applies its value on Enter or when it loses focus,
 * so half-typed names aren't checked while typing. Escape undoes. Give it a
 * `key` of its value so it resets when the name changes elsewhere.
 */
export function NameField({
  id,
  label,
  value,
  className,
  onCommit,
}: NameFieldProps) {
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string>();

  const commit = () => {
    const name = draft.trim();

    if (name === value) {
      setDraft(value);
      setError(undefined);

      return;
    }

    setError(onCommit(name));
  };

  return (
    <div className={cn("grid gap-1", className)}>
      <Input
        aria-invalid={Boolean(error)}
        aria-label={label}
        className="font-mono"
        id={id}
        onBlur={commit}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();

          if (event.key === "Escape") {
            setDraft(value);
            setError(undefined);
          }
        }}
        value={draft}
      />
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
