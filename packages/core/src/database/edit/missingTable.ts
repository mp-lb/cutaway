import type { ChangeResult } from "../data/ChangeResult";

export const missingTable = (name: string): ChangeResult => ({
  ok: false,
  error: { message: `There's no table called "${name}".` },
});
