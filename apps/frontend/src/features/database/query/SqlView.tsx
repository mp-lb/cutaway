import { CodeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/**
 * The query written as SQL, behind a small button. It's out of the way on
 * purpose: it's for the curious, not something a beginner needs.
 */
export function SqlView({ sql }: { sql: string }) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            aria-label="Show as SQL"
            size="icon-sm"
            title="Show as SQL"
            type="button"
            variant="ghost"
          />
        }
      >
        <CodeIcon />
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>As SQL</DialogTitle>
          <DialogDescription>
            This is how the query would be written for a real database.
          </DialogDescription>
        </DialogHeader>
        <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs">
          {sql}
        </pre>
      </DialogContent>
    </Dialog>
  );
}
