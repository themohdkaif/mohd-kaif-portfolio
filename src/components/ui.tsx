import type { CSSProperties, ElementType, ReactNode } from "react";
import lines from "@/content/lines.json";
import type { Link } from "@/content/site";

export type Vars = CSSProperties & Record<`--${string}`, string | number>;

type AtProps = {
  as?: ElementType;
  /** position on the 1440-wide version 9 layout; y is the text baseline, exactly as drawn */
  x?: number; y?: number; r?: number; s?: number; w?: number; lh?: number;
  className?: string; children?: ReactNode; [key: string]: unknown;
};

/** Text placed on the version 9 grid on large screens, and in normal flow on small ones. */
export function At({ as: Tag = "p", x, y, r, s, w, lh, className = "", children, ...rest }: AtProps) {
  const v: Vars = {};
  if (x !== undefined) v["--x"] = x;
  if (r !== undefined) v["--r"] = r;
  if (y !== undefined) v["--y"] = y;
  if (s !== undefined) v["--s"] = s;
  if (w !== undefined) v["--w"] = w;
  if (lh !== undefined) v["--lh"] = lh;
  return <Tag className={`at ${r !== undefined ? "at-r" : x === undefined ? "at-c" : ""} ${className}`} style={v} {...rest}>{children}</Tag>;
}

type BoxProps = { as?: ElementType; x?: number; y?: number; w?: number; h?: number; className?: string; children?: ReactNode; style?: Vars; [key: string]: unknown };

/** A block (picture, panel, button row) placed on the same grid. */
export function Box({ as: Tag = "div", x, y, w, h, className = "", children, style, ...rest }: BoxProps) {
  // "initial" stops a parent box's size from leaking into this one
  const v: Vars = { "--x": x ?? 0, "--y": y ?? 0, "--w": "initial", "--bh": "initial", ...style };
  if (w !== undefined) v["--w"] = w;
  if (h !== undefined) v["--bh"] = h;
  return <Tag className={`box ${className}`} style={v} {...rest}>{children}</Tag>;
}

type LineKey = keyof typeof lines;

/** One stretch of the ink line that runs down the whole page. */
export function Ink({ id, className = "" }: { id: LineKey; className?: string }) {
  const l = lines[id];
  return (
    <svg className={`ink ${className}`} viewBox={`0 0 1440 ${l.h}`} aria-hidden="true" focusable="false">
      {l.paths.map((p) => (
        <path key={p.d} data-ink d={p.d} stroke={p.c} style={{ "--sw": p.w } as Vars} />
      ))}
    </svg>
  );
}

/** the dark sheets, where a soft light follows the hand */
const LIT = new Set(["work", "palmpay", "ledger", "experience", "contact"]);
/** the lacquered sheets, where a reflection slides across as you scroll */
const GLOSS = new Set(["work", "palmpay", "experience", "contact"]);
const GOLD = "#E0A33C";

export function Section({ id, h, bg, fg = "#17132F", className = "", children, ink, line, label }: {
  id: string; h: number; bg: string; fg?: string; className?: string; children: ReactNode; ink?: LineKey;
  /** the simpler line used on small screens */
  line?: { shape: "l" | "lr" | "rl" | "turn" | "r"; color: string }; label?: string;
}) {
  return (
    <section id={id} data-sec={id} aria-labelledby={label} className={`sec ${className}`} style={{ "--h": h, background: bg, color: fg } as Vars}>
      {GLOSS.has(id) && <i className="gloss" aria-hidden="true"><b /></i>}
      {LIT.has(id) && <i className="lamp" aria-hidden="true" />}
      <div className="stage">
        {ink && <Ink id={ink} className={line ? "ink-wide" : ""} />}
        {line && <span aria-hidden="true" className={`mline mline-${line.shape}`} style={{ "--lc": line.color } as Vars} />}
        {children}
      </div>
    </section>
  );
}

export function Btn({ href, children, bg, fg, line, w, className = "" }: { href: string; children: ReactNode; bg: string; fg: string; line?: string; w: number; className?: string }) {
  const out = href.startsWith("http") || href.endsWith(".pdf");
  return (
    <a className={`btn ${bg === GOLD ? "foil" : ""} ${className}`} href={href} style={{ "--bg": bg, "--fg": fg, "--ln": line ?? bg, "--w": w } as Vars} {...(out ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
      {out && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

export function ProjectLinks({ links, name, fg, widths }: { links: Link[]; name: string; fg: string; widths: number[] }) {
  return links.map((l, i) => (
    <Btn key={l.label} href={l.href} w={widths[i]} bg={i === 0 ? GOLD : "transparent"} fg={i === 0 ? "#17132F" : fg} line={i === 0 ? GOLD : fg}>
      {l.label}<span className="sr-only"> for {name}</span>
    </Btn>
  ));
}

/** The hand-drawn underline. */
export function Wave({ color, w, sw = 4, className = "", ...rest }: { color: string; w: number; sw?: number; className?: string; [k: string]: unknown }) {
  const p = (n: number) => +(w * n).toFixed(1);
  return (
    <svg className={`wave ${className}`} viewBox={`0 -10 ${w} 20`} style={{ "--w": w } as Vars} aria-hidden="true" focusable="false" {...rest}>
      <path d={`M0 0C${p(0.18)} -9 ${p(0.3)} 8 ${p(0.5)} 0S${p(0.82)} -7 ${w} 1`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1000} />
    </svg>
  );
}

export function Steps({ items, className = "" }: { items: string[]; className?: string }) {
  return <ol className={`steps ${className}`}>{items.map((s) => <li key={s}><span>{s}</span></li>)}</ol>;
}
