import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteRuleStyles } from "../canvas/deleteRuleStyles";

type DatabaseHelpProps = {
  onAddTable: () => void;
};

/** Shown when no table is selected: what the diagram means. */
export function DatabaseHelp({ onAddTable }: DatabaseHelpProps) {
  return (
    <div className="grid gap-4 p-4 text-sm">
      <div className="grid gap-1">
        <h2 className="font-heading text-base font-medium">Design your data</h2>
        <p className="text-muted-foreground">
          Each box is a table. Each row in a table gets an automatic id. A link
          column stores the id of a row in another table; the line shows where
          it points.
        </p>
      </div>
      <div className="grid gap-2">
        <h3 className="font-medium">When a linked row is deleted</h3>
        {Object.entries(deleteRuleStyles).map(([rule, style]) => (
          <div className="grid gap-1" key={rule}>
            <span
              className="justify-self-start rounded-full px-2 py-0.5 text-xs font-semibold text-white"
              style={{ background: style.colour }}
            >
              {style.label}
            </span>
            <span className="text-muted-foreground">{style.description}</span>
          </div>
        ))}
        <p className="text-muted-foreground">
          Try deleting a customer in the data below and watch what else goes.
        </p>
      </div>
      <p className="text-muted-foreground">
        Click a table to edit it, or drag it to move it.
      </p>
      <Button
        className="justify-self-start"
        onClick={onAddTable}
        size="sm"
        type="button"
      >
        <PlusIcon />
        Add table
      </Button>
    </div>
  );
}
