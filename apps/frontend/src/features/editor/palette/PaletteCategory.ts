/** A category from the core toolbox: fixed blocks, or a `custom` list built on demand. */
export type PaletteCategory = {
  name: string;
  colour: string;
  contents?: readonly object[];
  custom?: string;
};
