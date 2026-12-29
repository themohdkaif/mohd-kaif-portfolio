"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { fitHold, readHold } from "@/lib/hold";
import { inkNotes } from "@/lib/enter";
import { startInk } from "@/lib/ink";
import { holdStill } from "@/lib/still";

gsap.registerPlugin(useGSAP, ScrollTrigger);
if (typeof window !== "undefined") ScrollTrigger.clearScrollMemory("manual");

/* One rhythm for the whole page. */
const EASE = "power3.out";
const T = 0.7;
const GAP = 0.07;

export default function Motion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    const root = document.documentElement;
    const $ = <E extends Element = HTMLElement>(s: string, el: ParentNode = document) => gsap.utils.toArray<E>(el.querySelectorAll(s));
    clearTimeout((window as unknown as { __still?: number }).__still);

    mm.add({ wide: "(min-width: 1100px)", small: "(max-width: 1099.98px)", motion: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      const { wide, motion } = ctx.conditions as { wide: boolean; motion: boolean };
      if (!motion) { root.classList.remove("anim"); return; }
      root.classList.add("anim", "ready");

      const once = (trigger: Element, start = "top 78%") => ({ trigger, start, once: true });
      /* things you can touch: a mouse passing over them or a tap plays them, one run at a time */
      const hands = new AbortController();
      const touch = (el: Element, run: () => void) => {
        el.addEventListener("pointerenter", (e) => { if ((e as PointerEvent).pointerType === "mouse") ctx.add(run); }, { passive: true, signal: hands.signal });
        el.addEventListener("click", (e) => { if ((e as PointerEvent).pointerType !== "mouse") ctx.add(run); }, { passive: true, signal: hands.signal });
      };
      const move = wide ? 1 : 0.6; // shorter travel on phones

      /* Me: the screen holds still while you scroll the picture into being. The light comes up, a cursor
         traces the outline, it fills from below, the name rises through it, then the page moves on */
      const fit = () => fitHold(wide);
      fit();
      ScrollTrigger.addEventListener("refreshInit", fit);
      const me = document.querySelector("#me .figure")!;
      const trace = me.querySelector<SVGPathElement>('[data-a="trace"]')!;
      const len = trace.getTotalLength(), cur = me.querySelector<SVGGElement>('[data-a="cur"]')!, at = { v: 0 };
      const place = () => { const p = trace.getPointAtLength(len * at.v); const by = +(me as SVGElement).dataset.by! || 1; cur.setAttribute("transform", `translate(${720 + (p.x * 0.52 - 300.6) * by} ${832 + (p.y * 0.52 - 720) * by})`); };
      gsap.timeline({ defaults: { ease: "power1.out" }, scrollTrigger: {
        start: () => readHold().start - window.innerHeight * 0.25,
        end: () => { const h = readHold(); return h.start + h.length * 0.84; }, // the finished picture rests a moment before it lets go
        scrub: 0.25,
      } })
        .from(me.querySelectorAll('[data-a="glow"] circle'), { scale: 0.6, opacity: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.1 }, 0)
        .fromTo(trace, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, ease: "none" }, 0.5)
        .to(at, { v: 1, duration: 1.2, ease: "none", onUpdate: place }, 0.5)
        .fromTo(cur, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.5).to(cur, { opacity: 0, duration: 0.15 }, 1.7)
        .fromTo(me.querySelector('[data-a="fill"]'), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "none" }, 1.6)
        .from(me.querySelector('[data-a="im"]'), { opacity: 0, y: 14, duration: 0.25 }, 2)
        .from(me.querySelectorAll('[data-a="kaif"]'), { y: 280, duration: 0.7 }, 2.15)
        .from(".me-copy .at", { opacity: 0, duration: 0.35, stagger: 0.05 }, 2.6)
        .from(wide ? [] : $(".me-line"), { opacity: 0, duration: 0.2 }, 2.8);
      /* small screens: the line runs on from the first screen, from the moment the pen reaches the edge */
      if (!wide) gsap.fromTo(me.querySelector('[data-a="rail"]'), { strokeDasharray: 1000, strokeDashoffset: 1000 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: {
        start: () => readHold().top - window.innerHeight * 0.56, end: () => { const h = readHold(); return h.start + h.length * 0.84; }, scrub: 0.25,
      } });

      /* Title screens */
      const tp = document.querySelector("#work .title-art")!;
      $(".gloss b").forEach((b) => gsap.fromTo(b, { xPercent: -16 }, { xPercent: 16, ease: "none", scrollTrigger: { trigger: b.closest(".sec")!, start: "top bottom", end: "bottom top", scrub: 0.6 } })); // the reflection glides as the sheet passes the light
      const paste = gsap.timeline({ scrollTrigger: { trigger: tp, start: "top 88%", end: wide ? "top 12%" : "top 30%", scrub: 0.5 }, defaults: { ease: "power2.out", duration: T } }) // pasted down, or peeled off, as you scroll
        .from($('[data-a="cut"]', tp), { y: -90 * move, rotation: (i) => (i % 2 ? 14 : -14), opacity: 0, transformOrigin: "50% 50%", stagger: GAP })
        .from($('[data-a="mini"]', tp), { y: 160 * move, rotation: (i) => (i % 2 ? -9 : 9), opacity: 0, transformOrigin: "50% 50%", stagger: GAP }, 0.35);

      $('[data-a="cut"], [data-a="mini"]', tp).forEach((el, i) => {
        const tilt = i % 2 ? 5 : -5;
        let up: gsap.core.Timeline | null = null;
        touch(el, () => {
          if (up?.isActive() || paste.progress() < 1) return;
          up = gsap.timeline().to(el, { y: -20, rotation: tilt, transformOrigin: "50% 50%", duration: 0.22, ease: "power2.out" }).to(el, { y: 0, rotation: 0, duration: 0.8, ease: "elastic.out(1, 0.45)" });
        });
      });

      const hang = $<SVGGElement>('#skills [data-a="hang"]');
      const drops = hang.map((el, i) => ({ el, y: -560, r: i % 2 ? -9 : 9 })); // each letter swings from the top of its own string
      const swing = () => drops.forEach((d) => d.el.setAttribute("transform", `translate(0 ${d.y}) rotate(${d.r})`));
      swing();
      gsap.timeline({ scrollTrigger: once(hang[0].closest("section")!, "top 58%"), onUpdate: swing })
        .to(drops, { y: 0, duration: 0.6, ease: "power2.out", stagger: GAP })
        .to(drops, { r: 0, duration: 1.6, ease: "elastic.out(1, 0.35)", stagger: GAP }, 0.25);
      drops.forEach((d, i) => {
        let push: gsap.core.Timeline | null = null;
        touch(d.el, () => {
          if (push?.isActive() || d.y !== 0 || Math.abs(d.r) > 0.3) return;
          const set = () => d.el.setAttribute("transform", `translate(0 ${d.y}) rotate(${d.r})`);
          push = gsap.timeline({ onUpdate: set }).to(d, { r: i % 2 ? 5 : -5, duration: 0.22, ease: "power2.out" }).to(d, { r: 0, duration: 1.7, ease: "elastic.out(1, 0.3)" });
        });
      });

      $(".title-sub").forEach((el) => gsap.from(el, { opacity: 0, y: 18, duration: T, ease: EASE, scrollTrigger: once(el, "top 94%") }));

      /* Lead projects: words land, the print is taped down, the explanation slides up */
      $(".sec.lead").forEach((sec) => {
        const print = sec.querySelector("[data-print]")!;
        const panel = sec.querySelector("[data-panel]")!;
        gsap.timeline({ scrollTrigger: once(sec, "top 66%"), defaults: { ease: EASE, duration: T } })
          .from($(".ib, .phrase", sec), { y: 46 * move, opacity: 0, stagger: GAP })
          .from(sec.querySelector("[data-rise]"), { y: 26 * move, opacity: 0 }, 0.2);
        gsap.from(panel, { y: 60 * move, opacity: 0, duration: T, ease: EASE, scrollTrigger: once(panel, "top 90%") });

        /* each picture acts out what its project does */
        const act = gsap.timeline({ paused: true, defaults: { ease: EASE, duration: T } });
        gsap.from(print, { y: -40 * move, opacity: 0, rotation: "+=5", ease: EASE, duration: T, scrollTrigger: { ...once(print, wide ? "top 62%" : "top 74%"), onEnter: () => { act.play(); } } });
        touch(print, () => { if (act.progress() === 1 && !(sec as HTMLElement).dataset.demo) act.restart(); }); // ...and acts it out again when you ask
        const a = (n: string) => $(`[data-a="${n}"]`, print);
        const stamp = (at: number) => act.from(a("stamp"), { scale: 1.7, opacity: 0, transformOrigin: "50% 50%", duration: 0.32, ease: "power4.in" }, at);
        if (sec.id === "recoup") {
          act.from(a("coin"), { x: wide ? -170 : -90, opacity: 0, duration: 0.8 }, 0.3)
            .from(a("dash"), { x: -40, opacity: 0, duration: 0.4 }, 0.8)
            .from(a("arm"), { rotation: 68, svgOrigin: "443 215", duration: 0.55, ease: "bounce.out" }, 0.5);
          stamp(1.05);
        } else if (sec.id === "palmpay") {
          act.fromTo(a("vein"), { strokeDasharray: 1000, strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 0.9, ease: "power1.inOut", stagger: 0.09 }, 0.4);
        } else stamp(0.65);
      });

      /* Notes, tags, roles, stamps */
      const drop = (list: Element[], vars: gsap.TweenVars, start?: string) =>
        list.forEach((el, i) => gsap.from(el, { opacity: 0, duration: T, ease: EASE, delay: wide ? (i % 4) * GAP : 0, scrollTrigger: once(el, start ?? "top 86%"), ...vars }));
      /* My rules: each card is drawn, filled with colour and taped down */
      const notes = $("[data-note]"), cards = inkNotes(notes, wide);
      notes.forEach((el, i) => ScrollTrigger.create({ ...once(wide ? notes[0] : el, wide ? "top 62%" : "top 80%"), onEnter: () => ctx.add(() => cards.play(i)) }));
      $(".tag-swing").forEach((el, i) => gsap.fromTo(el, { "--lean": `${i % 2 ? 16 : -16}deg` }, { "--lean": "0deg", duration: 1.8, ease: "elastic.out(1, 0.3)", scrollTrigger: once(el, "top 92%") }));
      /* tags slide in along their string, and back out if you scroll back */
      $(".rail").forEach((rail) => $("[data-tag]", rail).forEach((el, j) => {
        const u = Math.min(root.clientWidth, 1920) / 1440, x = +el.style.getPropertyValue("--x"), dx = wide ? 300 : 0, dip = (n: number) => 66 * Math.sin(((n - 60) / 1320) * Math.PI);
        gsap.from(el, { x: wide ? dx * u : 120, y: wide ? (dip(x + dx) - dip(x)) * u : 0, opacity: 0, ease: "power1.out", scrollTrigger: { trigger: wide ? rail.querySelector("h3")! : el.closest(".rail-row")!, start: `top+=${j * (wide ? 26 : 16)} 88%`, end: `top+=${j * (wide ? 26 : 16)} ${wide ? 48 : 62}%`, scrub: 0.4 } });
      }));
      if (!wide) $<SVGPathElement>("[data-mark]").forEach((p) => { const n = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: `${n} ${n + 40}`, strokeDashoffset: n }, { strokeDashoffset: 0, duration: 0.8, delay: 0.5, ease: "power2.inOut", scrollTrigger: once(p, "top 80%") }); });
      drop($("[data-role] > *:not(svg)"), { y: 24 * move, delay: 0 });
      $("[data-rule] path, [data-wave] path").forEach((p) => gsap.fromTo(p, { strokeDasharray: 1000, strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", scrollTrigger: once(p.closest("svg")!, "top 88%") }));

      /* Achievements: nothing is there until you reach it, then each one is pressed into the page:
         it hangs close to you, drops hard, gives under the weight, and the ink settles */
      let free = 0; // one press at a time, however fast you scroll
      $("[data-win]").forEach((el, i) => {
        const print = el.querySelector(".win")!, shade = el.querySelector(".win-shade")!, tilt = i % 2 ? 5 : -5;
        const press = gsap.timeline({ paused: true });
        ScrollTrigger.create({ ...once(el, wide ? `top ${84 - i * 9}%` : "top 78%"), onEnter: () => {
          const now = gsap.ticker.time, wait = Math.max(0, free - now);
          free = now + wait + 0.36;
          ctx.add(() => { gsap.delayedCall(wait, () => press.play()); }); // belongs to the page, so it is cleared with everything else
        } });
        el.addEventListener("click", () => { if (press.progress() === 1) press.restart(); }, { passive: true, signal: hands.signal }); // press it again yourself
        press.fromTo(print, { opacity: 0, scale: 1.5, rotation: `+=${tilt}` }, { opacity: 0.9, duration: 0.12, ease: "none" })
          .to(print, { scale: 0.91, rotation: `-=${tilt}`, duration: 0.24, ease: "power4.in" }, 0.08)
          .fromTo(shade, { opacity: 0, scale: 1.5, y: 46 }, { opacity: 0.5, scale: 1, y: 6, duration: 0.24, ease: "power4.in" }, 0.08).to(shade, { opacity: 0, duration: 0.3 }, 0.34)
          .to(el, { y: 5, duration: 0.05, ease: "power2.out" }, 0.32).to(el, { y: 0, duration: 0.28, ease: "power2.out" })
          .to(print, { scale: 1, duration: 0.4, ease: "back.out(2.2)" }, 0.4)
          .fromTo(print, { opacity: 0.62 }, { opacity: 1, duration: 0.6, ease: "power1.out", immediateRender: false }, 0.4);
      });

      /* The signing card and its wax seal */
      const card = document.querySelector("[data-signcard]")!;
      gsap.timeline({ scrollTrigger: once(card, "top 82%"), defaults: { ease: EASE, duration: T } })
        .from(card, { y: 90 * move, opacity: 0, rotation: 3 })
        .from("[data-seal]", { scale: 1.8, opacity: 0, duration: 0.35, ease: "power4.in" }, 0.6);

      /* Small screens: a lighter line that simply uncovers itself */
      const after = (el: Element) => (el.closest("[data-hold]") ? readHold().length : 0);
      if (!wide) $(".mline").forEach((el) => gsap.fromTo(el, { clipPath: "inset(0% -10% 100% -10%)" }, { clipPath: "inset(0% -10% 0% -10%)", ease: "none", scrollTrigger: { trigger: el, start: () => `top+=${after(el)} 62%`, end: () => `bottom+=${after(el)} 62%`, scrub: 0.4 } }));

      const stop = startInk(wide), letGo = holdStill();
      return () => { stop(); letGo(); hands.abort(); cards.clear(); ScrollTrigger.removeEventListener("refreshInit", fit); hang.forEach((el) => el.removeAttribute("transform")); root.classList.remove("ready"); };
    });

    /* fonts change heights, so measure again once they are in */
    let live = true;
    /* a link shared straight to a section still lands there, unless the visitor is already moving */
    const own = new AbortController();
    let moved = false;
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach((t) => addEventListener(t, () => { moved = true; }, { passive: true, once: true, signal: own.signal }));
    const land = () => {
      const el = live && !moved && document.getElementById(location.hash.slice(1));
      if (el && Math.abs(el.getBoundingClientRect().top) > 12) el.scrollIntoView({ behavior: "instant" });
    };
    document.fonts.ready.then(() => { if (live) { ScrollTrigger.refresh(); land(); } });
    const again = [300, 800, 1600, 2600].map((t) => setTimeout(land, t)); // on a slow first load the page is still settling
    return () => { live = false; again.forEach(clearTimeout); own.abort(); mm.revert(); };
  });
  return null;
}
