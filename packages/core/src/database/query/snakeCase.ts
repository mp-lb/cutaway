/** A plain name written the way code names things: "Cake items" → "cake_items". */
export const snakeCase = (name: string): string =>
  name.trim().toLowerCase().replace(/\s+/g, "_");
