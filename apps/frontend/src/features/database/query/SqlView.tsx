/** The query written as SQL, to show what a database would run. */
export function SqlView({ sql }: { sql: string }) {
  return (
    <details className="rounded-xl border bg-muted/40 text-sm">
      <summary className="cursor-pointer px-3 py-2 font-medium">As SQL</summary>
      <pre className="overflow-x-auto px-3 pb-3 font-mono text-xs">{sql}</pre>
    </details>
  );
}
