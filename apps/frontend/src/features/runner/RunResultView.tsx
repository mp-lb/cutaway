import type { RunResult } from "@mp-lb/cutaway-core";
import { Button } from "@/components/ui/button";
import { describeEffect } from "@/features/database/data/describeEffect";
import { cn } from "@/lib/utils";

type RunResultViewProps = {
  result: RunResult;
  onShowBlock: (blockId: string) => void;
};

/**
 * Shows what a procedure returned and saved, or why it failed or refused,
 * and what it logged.
 */
export function RunResultView({ result, onShowBlock }: RunResultViewProps) {
  const refused = !result.ok && result.error.refused;

  return (
    <div className="grid gap-4">
      {result.ok ? (
        <>
          <section className="grid gap-2">
            <h3 className="text-sm font-medium">Returned</h3>
            <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-sm">
              {result.value === null
                ? "nothing"
                : JSON.stringify(result.value, null, 2)}
            </pre>
          </section>
          {result.changes.length > 0 ? (
            <section className="grid gap-2">
              <h3 className="text-sm font-medium">Saved</h3>
              <ul className="grid gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm">
                {result.changes.map((effect, index) => (
                  <li key={index}>{describeEffect(effect)}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : (
        <section
          className={cn(
            "grid gap-2 rounded-lg border p-3",
            refused
              ? "border-amber-500/50 bg-amber-500/10"
              : "border-destructive/40 bg-destructive/10",
          )}
        >
          <h3
            className={cn(
              "text-sm font-medium",
              refused ? "text-amber-700" : "text-destructive",
            )}
          >
            {refused ? "Refused" : "Error"}
          </h3>
          <p className="text-sm">{result.error.message}</p>
          <p className="text-xs text-muted-foreground">Nothing was saved.</p>
          {result.error.nodeId ? (
            <Button
              className="justify-self-start"
              onClick={() => onShowBlock(result.error.nodeId ?? "")}
              size="sm"
              type="button"
              variant="outline"
            >
              Show block
            </Button>
          ) : null}
        </section>
      )}
      <section className="grid gap-2">
        <h3 className="text-sm font-medium">Log</h3>
        {result.logs.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing was logged.</p>
        ) : (
          <ol className="grid gap-1 rounded-lg bg-muted p-3 font-mono text-xs">
            {result.logs.map((entry, index) => (
              <li key={index}>{entry.text}</li>
            ))}
          </ol>
        )}
      </section>
      <p className="text-xs text-muted-foreground">
        Ran {result.steps.toLocaleString("en")} steps.
      </p>
    </div>
  );
}
