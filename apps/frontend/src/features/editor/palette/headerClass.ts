/** The CSS class for a category's accordion header, such as `cutawayPaletteHeader-control`. */
export const headerClass = (category: string) =>
  `cutawayPaletteHeader-${category.toLowerCase().replace(/\W+/g, "-")}`;
