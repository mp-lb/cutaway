/** Bright, Scratch-like colours, one per table in schema order. */
const palette = [
  "#4c97ff",
  "#9966ff",
  "#ff6680",
  "#ffab19",
  "#59c059",
  "#cf63cf",
  "#5cb1d6",
  "#ff8c1a",
];

export const tableColour = (index: number): string =>
  palette[index % palette.length] ?? "#4c97ff";
