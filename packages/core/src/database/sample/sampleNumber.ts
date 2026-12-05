type NumberContext = {
  column: string;
  random: () => number;
};

const between = (low: number, high: number, random: () => number) =>
  low + Math.floor(random() * (high - low + 1));

/** A plausible number for a column, guessed from its name. */
export const sampleNumber = ({ column, random }: NumberContext): number => {
  const has = (...parts: string[]) =>
    parts.some((part) => column.includes(part));

  if (has("price", "cost", "amount", "total", "balance", "salary")) {
    return between(5, 200, random) + 0.99;
  }

  if (has("quantity", "qty", "count", "stock")) return between(1, 5, random);
  if (has("age")) return between(18, 80, random);
  if (has("year")) return between(1990, 2025, random);
  if (has("rating", "stars")) return between(1, 5, random);
  if (has("score", "percent")) return between(0, 100, random);

  return between(1, 100, random);
};
