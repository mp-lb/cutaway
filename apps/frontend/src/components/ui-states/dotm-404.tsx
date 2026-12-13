"use client";

import type { CSSProperties } from "react";

import "./dotmatrix-loader.css";
import { cn } from "@/lib/utils";

type Dotm404Props = {
  className?: string;
  dotSize?: number;
  gap?: number;
};

// 3×5 dot-matrix digits, one row per string.
const four = ["1.1", "1.1", "111", "..1", "..1"];
const zero = ["111", "1.1", "1.1", "1.1", "111"];
const spacer = [".", ".", ".", ".", "."];

const rows = four.map((_, row) =>
  [four, spacer, zero, spacer, four].map((glyph) => glyph[row]).join(""),
);

const columnCount = rows[0]!.length;

export function Dotm404({ className, dotSize = 10, gap = 5 }: Dotm404Props) {
  return (
    <div
      aria-hidden="true"
      className={cn("dmx-root text-foreground", className)}
      style={
        {
          "--dmx-opacity-base": 0.6,
          "--dmx-speed": 1.6,
        } as CSSProperties
      }
    >
      <div
        className="grid"
        style={{
          gap,
          gridTemplateColumns: `repeat(${columnCount}, ${dotSize}px)`,
          gridAutoRows: `${dotSize}px`,
        }}
      >
        {rows.flatMap((line, row) =>
          [...line].map((cell, col) =>
            cell === "1" ? (
              <span
                className="dmx-dot dmx-ripple"
                key={`${row}-${col}`}
                style={
                  { opacity: 1, "--dmx-ripple-ring": col } as CSSProperties
                }
              />
            ) : (
              <span
                className="dmx-dot"
                key={`${row}-${col}`}
                style={{ opacity: 0.08 }}
              />
            ),
          ),
        )}
      </div>
    </div>
  );
}
