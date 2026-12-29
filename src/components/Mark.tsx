import type { ReactNode } from "react";

const SHAPES = {
  line: { box: "0 0 200 16", d: "M4 9C40 3 92 13 130 7S184 5 196 9", w: 5 },
  ring: { box: "0 0 200 110", d: "M150 14C96 -2 16 12 8 54C2 96 70 106 118 101C172 95 200 72 190 42C182 16 128 4 84 12", w: 4.5 },
  tick: { box: "0 0 60 50", d: "M5 27C11 32 16 38 20 45C29 27 41 13 55 5", w: 7 },
};

/** Words the pen stops at: it leaves the line, marks them, and goes back. */
export function Mark({ kind, color, children }: { kind: keyof typeof SHAPES; color: string; children?: ReactNode }) {
  const s = SHAPES[kind];
  return (
    <span className={`mark mark-${kind}`}>{children}
      <svg viewBox={s.box} aria-hidden="true" focusable="false"><path data-mark d={s.d} fill="none" stroke={color} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
}
