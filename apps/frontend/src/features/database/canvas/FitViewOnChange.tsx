import { useReactFlow } from "@xyflow/react";
import { useEffect, useRef } from "react";

type FitViewOnChangeProps = {
  /** The view refits whenever this changes, such as when a table is added. */
  watch: string;
};

/** Keeps every table in view after tables are added, removed or tidied. */
export function FitViewOnChange({ watch }: FitViewOnChangeProps) {
  const { fitView } = useReactFlow();
  const first = useRef(true);

  useEffect(() => {
    // The first fit is done by ReactFlow's own fitView prop.
    if (first.current) {
      first.current = false;
      return;
    }

    void fitView({ padding: 0.15, duration: 300 });
  }, [watch, fitView]);

  return null;
}
