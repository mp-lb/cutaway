import type { Layout, Position } from "./DatabaseEditorState";

/** A spot for a new table: to the right of everything on the canvas. */
export const placeNewTable = (layout: Layout): Position => {
  const positions = Object.values(layout);

  if (positions.length === 0) return { x: 0, y: 0 };

  return {
    x: Math.max(...positions.map(({ x }) => x)) + 320,
    y: Math.min(...positions.map(({ y }) => y)),
  };
};
