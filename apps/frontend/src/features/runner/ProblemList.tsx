import type { CompileProblem } from "@mp-lb/cutaway-core";
import { Button } from "@/components/ui/button";

type ProblemListProps = {
  problems: CompileProblem[];
  onShowBlock: (blockId: string) => void;
};

/** Lists problems that stop endpoints from running, with a way to find them. */
export function ProblemList({ problems, onShowBlock }: ProblemListProps) {
  if (problems.length === 0) return null;

  return (
    <section className="grid gap-2">
      <h3 className="text-sm font-medium">Fix these to run</h3>
      <ul className="grid gap-2">
        {problems.map((problem, index) => (
          <li
            className="flex items-start justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-sm"
            key={`${problem.blockId}-${index}`}
          >
            <span>{problem.message}</span>
            <Button
              onClick={() => onShowBlock(problem.blockId)}
              size="sm"
              type="button"
              variant="ghost"
            >
              Show
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
