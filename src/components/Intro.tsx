"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

const HELLO = "M22 192C74 176 142 112 152 56C157 24 132 18 119 50C103 92 94 150 88 208C94 160 122 118 150 116C182 114 166 156 163 182C161 206 184 210 206 196C238 178 270 156 268 130C266 108 234 108 224 140C212 182 234 210 268 204C314 194 352 112 356 58C358 24 332 20 321 52C304 104 292 206 332 206C374 204 414 112 418 58C420 24 394 20 383 52C366 104 352 206 396 206C426 206 438 180 446 156C454 128 474 114 496 114C526 114 536 138 530 164C522 194 498 208 476 206C448 202 440 176 450 150C458 128 476 116 494 116C508 140 552 142 594 120";

/** The opening: "hello" writes itself in a box that is dragged from small to large, until the box is the page. */
export default function Intro() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = document.documentElement, el = ref.current!;
    const done = () => { root.classList.remove("intro-on"); (window as unknown as { __hello?: boolean }).__hello = true; window.dispatchEvent(new Event("hello:done")); };
    if (!root.classList.contains("intro-on")) { done(); return; }

    const box = el.querySelector<HTMLElement>(".intro-box")!, path = el.querySelector("path")!;
    const W = window.innerWidth, H = window.innerHeight;
    const big = Math.min(W * 0.8, H * 1.35, 980), small = big * 0.2, r = 290 / 620;
    const tl = gsap.timeline({ onComplete: done });
    tl.set(box, { width: small, height: small * r, visibility: "visible" })
      .from(box, { opacity: 0, duration: 0.2 }, 0)
      .fromTo(".intro-cursor", { x: 120, y: 90, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.35, ease: "power3.out" }, 0)
      .to(box, { width: big, height: big * r, duration: 1.7, ease: "power2.inOut" }, 0.4)
      .set(path, { visibility: "visible" }, 0.45)
      .fromTo(path, { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 2, ease: "power1.inOut" }, 0.45)
      .to(".intro-cursor", { x: 60, y: 50, opacity: 0, duration: 0.3, ease: "power2.in" }, 2.35)
      .to(box, { width: W * 1.06, height: H * 1.06, duration: 0.75, ease: "power3.inOut" }, 2.75)
      .to(".intro-box svg", { opacity: 0, duration: 0.3, ease: "none" }, 3.1)
      .to(el, { opacity: 0, duration: 0.3, ease: "none" }, 3.5);

    /* nobody has to wait: any scroll, tap or key moves it along */
    const skip = () => { tl.timeScale(5); };
    const on = ["wheel", "touchstart", "pointerdown", "keydown"];
    on.forEach((n) => window.addEventListener(n, skip, { passive: true }));
    return () => on.forEach((n) => window.removeEventListener(n, skip));
  }, { scope: ref });

  return (
    <div ref={ref} className="intro" aria-hidden="true">
      <div className="intro-box">
        <svg viewBox="0 -20 620 290" focusable="false"><path d={HELLO} pathLength={1000} /></svg>
        {["0 0", "50% 0", "100% 0", "0 50%", "100% 50%", "0 100%", "50% 100%", "100% 100%"].map((p) => <i key={p} style={{ left: p.split(" ")[0], top: p.split(" ")[1] }} />)}
        <span className="intro-cursor"><svg viewBox="0 0 42 46" focusable="false"><path d="M0 0L12 46L22 28L42 26Z" fill="#F7F0E3" stroke="#17132F" strokeWidth="2" strokeLinejoin="round" /></svg><b>Kaif</b></span>
      </div>
      <p>Tap to skip</p>
    </div>
  );
}
