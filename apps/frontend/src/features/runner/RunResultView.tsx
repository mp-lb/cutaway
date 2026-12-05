import type { RunResult } from "@mp-lb/cutaway-core";
import { Button } from "@/components/ui/button";

type RunResultViewProps = {
  result: RunResult;
  onShowBlock: (blockId: string) => void;
};

/** Shows what an endpoint returned (or why it failed) and what it logged. */
export function RunResultView({ result, onShowBlock }: RunResultViewProps) {
  return (
    <div className="grid gap-4">
      {result.ok ? (
        <section className="grid gap-2">
          <h3 className="text-sm font-medium">Returned</h3>
          <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-sm">
            {result.value === null
              ? "nothing"
              : JSON.stringify(result.value, null, 2)}
          </pre>
        </section>
      ) : (
        <section className="grid gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3">
          <h3 className="text-sm font-medium text-destructive">Error</h3>
          <p className="text-sm">{result.error.message}</p>
          {result.error.blockId ? (
            <Button
              className="justify-self-start"
              onClick={() => onShowBlock(result.error.blockId ?? "")}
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
