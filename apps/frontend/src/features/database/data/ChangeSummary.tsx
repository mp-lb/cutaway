import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Outcome } from "../state/DatabaseEditorState";
import { describeEffect } from "./describeEffect";

type ChangeSummaryProps = {
  outcome: Outcome;
  onShowTable: (table: string) => void;
  onDismiss: () => void;
};

/** What the last change did, including every knock-on effect of a delete. */
export function ChangeSummary({
  outcome,
  onShowTable,
  onDismiss,
}: ChangeSummaryProps) {
  const failed = outcome.kind === "error";

  return (
    <div
      className={cn(
        "flex max-h-40 items-start gap-2 overflow-y-auto rounded-xl border p-3 text-sm",
        failed
          ? "border-destructive/40 bg-destructive/10"
          : "border-emerald-500/40 bg-emerald-500/10",
      )}
      role="status"
    >
      <div className="grid flex-1 gap-1">
        {failed ? (
          <>
            <p>{outcome.error.message}</p>
            {outcome.error.blockedBy?.length ? (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-muted-foreground">Blocked by:</span>
                {outcome.error.blockedBy.map(({ table, id }) => (
                  <Button
                    key={`${table}-${id}`}
                    onClick={() => onShowTable(table)}
                    size="xs"
                    type="button"
                    variant="outline"
                  >
                    {table} row {id}
                  </Button>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <ul className="grid gap-1">
            {outcome.effects.map((effect, index) => (
              <li
                className={
                  index > 0 && effect.kind !== "inserted"
                    ? "text-muted-foreground"
                    : undefined
                }
                key={index}
              >
                {describeEffect(effect)}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button
        aria-label="Dismiss"
        onClick={onDismiss}
        size="icon-sm"
        type="button"
        variant="ghost"
      >
        <XIcon />
      </Button>
    </div>
  );
}
