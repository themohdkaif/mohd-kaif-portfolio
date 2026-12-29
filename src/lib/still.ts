import gsap from "gsap";
import { readHold } from "./hold";

/** seconds the picture takes to draw itself on a touch screen */
const DRAW = 2.3;

/**
 * On touch screens one flick of the thumb is longer than the whole figure screen, so it would fly past half drawn.
 * The first time it reaches the top, the page stays still while the picture finishes, then scrolling is free again.
 * It happens once, never for a link that jumps past, and always lets go.
 */
export function holdStill() {
  if (!matchMedia("(pointer: coarse)").matches) return () => {};
  const root = document.documentElement, own = new AbortController(), { signal } = own;
  let done = false, jump = 0, held = false, run: gsap.core.Tween | undefined, safety = 0;
  const free = () => { held = false; clearTimeout(safety); root.style.removeProperty("overflow"); };
  const stop = (e: Event) => { if (held && e.cancelable) e.preventDefault(); };
  const draw = (from: number, to: number, share: number) => {
    done = held = true;
    root.style.overflow = "hidden"; // ends the flick; the page can still be moved from here
    const at = { y: from };
    run = gsap.to(at, { y: to, duration: DRAW * share, ease: "sine.inOut", onUpdate: () => window.scrollTo({ top: at.y, behavior: "instant" }), onComplete: free });
    safety = window.setTimeout(() => { run?.kill(); free(); }, 4000);
  };
  addEventListener("scroll", () => {
    if (done || performance.now() < jump) return;
    const { start, length } = readHold(), end = start + length * 0.92, y = window.scrollY;
    if (y < start - 1) return;
    if (y >= end) done = true; // already past it
    else draw(y, end, Math.max(0.35, (end - y) / (length * 0.92)));
  }, { passive: true, signal });
  addEventListener("click", (e) => { if ((e.target as Element).closest?.('a[href*="#"]')) jump = performance.now() + 2500; }, { capture: true, signal });
  addEventListener("touchmove", stop, { passive: false, signal });
  addEventListener("wheel", stop, { passive: false, signal });
  return () => { own.abort(); run?.kill(); free(); };
}
