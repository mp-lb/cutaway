import { toolbox } from "@mp-lb/cutaway-core";
import type { PaletteCategory } from "./PaletteCategory";

/** The palette's sections, in order, from the core toolbox definition. */
export const paletteCategories = toolbox.contents as readonly PaletteCategory[];
