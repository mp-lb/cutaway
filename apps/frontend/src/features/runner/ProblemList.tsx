import type { Problem } from "@mp-lb/cutaway-core";
import { Button } from "@/components/ui/button";

type ProblemListProps = {
  problems: Problem[];
  onShowBlock: (nodeId: string) => void;
};

/** Lists problems that stop procedures from running, with a way to find them. */
export function ProblemList({ problems, onShowBlock }: ProblemListProps) {
  if (problems.length === 0) return null;

  return (
    <section className="grid gap-2">
      <h3 className="text-sm font-medium">Fix these to run</h3>
      <ul className="grid gap-2">
        {problems.map((problem, index) => (
          <li
            className="flex items-start justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-sm"
            key={`${problem.nodeId}-${index}`}
          >
            <span>{problem.message}</span>
            {problem.nodeId ? (
              <Button
                onClick={() => onShowBlock(problem.nodeId ?? "")}
                size="sm"
                type="button"
                variant="ghost"
              >
                Show
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
