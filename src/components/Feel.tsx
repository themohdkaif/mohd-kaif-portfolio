"use client";
import { useEffect } from "react";

/**
 * How the page answers a hand. With a mouse: a soft light follows it over the dark sheets, buttons lean
 * towards it, foil catches it, and pictures shift a little on the page.
 * Everywhere: skill tags swing when brushed or tapped, and foil glints once when it comes into view. Nothing here runs when motion is turned off.
 */
export default function Feel() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const off = new AbortController(), opt = { passive: true, signal: off.signal };

    const seen = new IntersectionObserver((list) => list.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("glint"); seen.unobserve(e.target); }
    }), { threshold: 1, rootMargin: "0px 0px -12% 0px" });
    document.querySelectorAll(".foil").forEach((el) => seen.observe(el));

    /* skill tags hang on strings: a brush pushes them the way the hand moves, and they swing to rest */
    type Swing = { el: HTMLElement; a: number; v: number };
    const swings = new Map<Element, Swing>(), moving = new Set<Swing>();
    let swing = 0, then = 0;
    const sway = (now: number) => {
      const dt = Math.min(0.032, (now - then) / 1000 || 0.016); then = now;
      moving.forEach((s) => {
        s.v += (-60 * s.a - 2.6 * s.v) * dt; s.a += s.v * dt;
        if (Math.abs(s.a) < 0.05 && Math.abs(s.v) < 0.6) { s.a = s.v = 0; moving.delete(s); s.el.style.rotate = ""; }
        else s.el.style.rotate = `${s.a.toFixed(2)}deg`;
      });
      swing = moving.size ? requestAnimationFrame(sway) : 0;
    };
    const push = (li: Element, by: number) => {
      let s = swings.get(li);
      if (!s) swings.set(li, (s = { el: li.querySelector<HTMLElement>(".tag-swing")!, a: 0, v: 0 }));
      s.v = Math.max(-150, Math.min(150, s.v + by));
      moving.add(s);
      if (!swing) { then = performance.now(); swing = requestAnimationFrame(sway); }
    };
    document.querySelectorAll("[data-tag]").forEach((li, i) => {
      li.addEventListener("pointermove", (e) => { const p = e as PointerEvent; if (p.pointerType === "mouse" && p.movementX) push(li, -p.movementX * 5); }, opt);
      li.addEventListener("click", () => push(li, i % 2 ? 110 : -110), opt);
    });

    /* small, hand-made movement, only in the section you are looking at */
    const near = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle("live", e.isIntersecting)), { rootMargin: "-10% 0px" });
    document.querySelectorAll(".sec").forEach((el) => near.observe(el));

    let frame = 0;
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      let lamp: HTMLElement | null = null, px = 0, py = 0, x = 0, y = 0;
      const step = () => {
        frame = 0;
        if (!lamp) return;
        const r = lamp.parentElement!.getBoundingClientRect(), tx = px - r.left, ty = py - r.top;
        x += (tx - x) * 0.14; y += (ty - y) * 0.14;
        lamp.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
        if (Math.abs(tx - x) + Math.abs(ty - y) > 0.5) frame = requestAnimationFrame(step);
      };
      const light = (e: PointerEvent) => {
        px = e.clientX; py = e.clientY;
        const next = (e.target as Element).closest?.(".sec")?.querySelector<HTMLElement>(":scope > .lamp") ?? null;
        if (next !== lamp) {
          lamp = next;
          if (lamp) { const r = lamp.parentElement!.getBoundingClientRect(); x = px - r.left; y = py - r.top; }
        }
        if (lamp && !frame) frame = requestAnimationFrame(step);
      };
      addEventListener("pointermove", light, opt);

      const follow = (sel: string, reach: number) => document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
        el.addEventListener("pointermove", (e) => {
          const r = el.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width - 0.5, fy = (e.clientY - r.top) / r.height - 0.5;
          el.style.setProperty("--hx", `${(fx * reach).toFixed(1)}px`);
          el.style.setProperty("--hy", `${(fy * reach).toFixed(1)}px`);
          el.style.setProperty("--shine", `${(50 - fx * 90).toFixed(0)}%`);
        }, opt);
        el.addEventListener("pointerleave", () => ["--hx", "--hy", "--shine"].forEach((v) => el.style.removeProperty(v)), opt);
      });
      follow(".btn", 10);
      follow(".print", 12);
    }
    return () => { off.abort(); seen.disconnect(); near.disconnect(); cancelAnimationFrame(frame); cancelAnimationFrame(swing); moving.forEach((s) => { s.el.style.rotate = ""; }); };
  }, []);
  return null;
}
