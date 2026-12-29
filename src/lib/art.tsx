import { readFileSync } from "node:fs";
import { join } from "node:path";

const cache = new Map<string, { box: string; body: string }>();

function load(name: string) {
  let hit = cache.get(name);
  if (!hit) {
    const raw = readFileSync(join(process.cwd(), "art", `${name}.svg`), "utf8");
    const box = /viewBox="([^"]+)"/.exec(raw)![1];
    // ids are made unique per drawing, so two drawings can never share a clip or gradient
    const body = raw
      .slice(raw.indexOf(">") + 1, raw.lastIndexOf("</svg>"))
      .replace(/\bid="([^"]+)"/g, `id="${name}-$1"`)
      .replace(/url\(#([^)]+)\)/g, `url(#${name}-$1)`);
    hit = { box, body };
    cache.set(name, hit);
  }
  return hit;
}

/** Inlines a drawing from /art at build time. Decorative: the meaning is always in real text next to it. */
export function Art({ name, className, box }: { name: string; className?: string; box?: string }) {
  const a = load(name);
  return <svg className={className} viewBox={box ?? a.box} aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: a.body }} />;
}

export const artBody = (name: string) => load(name).body;
