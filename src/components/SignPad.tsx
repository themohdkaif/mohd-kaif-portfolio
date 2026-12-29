"use client";
import gsap from "gsap";
import { saveCard } from "@/lib/keepsake";
import { type FormEvent, type PointerEvent as PE, type ReactNode, useRef, useState } from "react";

type Pt = { x: number; y: number; t: number; w: number };

/** The empty half of the card. Visitors sign it, press the wax seal, and can keep a picture of it. Nothing is sent. */
export default function SignPad({ pen }: { pen: ReactNode }) {
  const pad = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const last = useRef<Pt | null>(null);
  const [signed, setSigned] = useState(false);
  const [sealed, setSealed] = useState(false);
  const [typing, setTyping] = useState(false);
  const [note, setNote] = useState("");

  const fit = () => {
    const c = cv.current!, d = Math.min(devicePixelRatio, 2);
    if (c.width !== Math.round(c.offsetWidth * d)) {
      c.width = Math.round(c.offsetWidth * d);
      c.height = Math.round(c.offsetHeight * d);
      c.getContext("2d")!.scale(d, d);
    }
    return c;
  };
  /* the seal lifts, comes down hard, and the whole card gives a little */
  const press = () => {
    setSealed(true); setNote("Sealed. Nice to meet you.");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.timeline()
      .to("[data-seal]", { y: -70, scale: 1.45, duration: 0.45, ease: "power2.out" })
      .to("[data-seal]", { y: 0, scale: 0.92, duration: 0.2, ease: "power4.in" })
      .to("[data-signcard]", { y: 8, duration: 0.05, ease: "power2.out" })
      .to("[data-signcard]", { y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" })
      .to("[data-seal]", { scale: 1, duration: 0.4, ease: "back.out(2.5)" }, "<");
  };
  const keep = () => saveCard(cv.current!).then(() => setNote("Saved to your device."), () => setNote("This browser couldn’t save it."));
  /* for anyone who can't draw: the name is written for them */
  const write = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("n") ?? "").trim();
    if (!name) return;
    const c = fit(), g = c.getContext("2d")!, w = c.offsetWidth, h = c.offsetHeight;
    const face = getComputedStyle(document.querySelector(".hand-h")!).fontFamily;
    let s = h * 0.42;
    g.clearRect(0, 0, w, h); g.fillStyle = "#17132F"; g.font = `italic 700 ${s}px ${face}`;
    s = Math.min(s, (s * w * 0.86) / g.measureText(name).width); g.font = `italic 700 ${s}px ${face}`;
    g.fillText(name, w * 0.05, h * 0.82);
    setTyping(false); setSigned(true);
  };

  const local = (e: PE) => {
    // the card is tilted, so convert the pointer into the card's own straight axes
    const el = pad.current!;
    const r = el.getBoundingClientRect();
    const a = (1.5 * Math.PI) / 180;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    return { x: dx * Math.cos(a) - dy * Math.sin(a) + el.offsetWidth / 2, y: dx * Math.sin(a) + dy * Math.cos(a) + el.offsetHeight / 2 };
  };
  const hold = (x: number, y: number) => {
    const p = pad.current!.querySelector<HTMLElement>("[data-yourpen]")!;
    p.style.setProperty("--px", `${x}px`);
    p.style.setProperty("--py", `${y}px`);
    pad.current!.dataset.held = "true";
  };
  const down = (e: PE) => {
    if (e.button !== 0) return;
    const c = fit();
    c.setPointerCapture(e.pointerId);
    last.current = { ...local(e), t: e.timeStamp, w: 3 };
    hold(last.current.x, last.current.y);
  };
  const move = (e: PE) => {
    const p = local(e), l = last.current;
    if (e.pointerType === "mouse" || l) hold(p.x, p.y);
    if (!l) return;
    // slow strokes lay more ink, fast ones less
    const v = Math.hypot(p.x - l.x, p.y - l.y) / Math.max(1, e.timeStamp - l.t);
    const w = l.w + (Math.max(1.5, 4.2 - v * 1.5) - l.w) * 0.3;
    const g = cv.current!.getContext("2d")!;
    g.strokeStyle = "#17132F"; g.lineCap = "round"; g.lineWidth = w;
    g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(p.x, p.y); g.stroke();
    last.current = { ...p, t: e.timeStamp, w };
    if (!signed) setSigned(true);
  };
  const up = () => { last.current = null; };
  const leave = () => { if (!last.current) delete pad.current!.dataset.held; };
  const clear = () => { const c = cv.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); setSigned(false); setSealed(false); setNote(""); };

  return (
    <div className="pad-wrap">
      <div ref={pad} className="pad">
        <canvas ref={cv} aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={leave} />
        {pen}
      </div>
      <div className="pad-foot">
        {typing ? (
          // oxlint-disable-next-line jsx-a11y/no-autofocus -- it only appears after "Type it instead" is pressed
          <form onSubmit={write}><label className="sr-only" htmlFor="yourname">Your name</label><input id="yourname" name="n" maxLength={24} autoComplete="off" placeholder="Your name" autoFocus /><button type="submit">Write it</button></form>
        ) : <>
          {!signed && <p>You, here</p>}
          {!signed && <button type="button" onClick={() => setTyping(true)}>Type it instead</button>}
          {signed && !sealed && <button type="button" className="pad-main" onClick={press}>Press the seal</button>}
          {sealed && <button type="button" className="pad-main" onClick={keep}>Keep a copy</button>}
          {signed && <button type="button" onClick={clear}>Clear</button>}
        </>}
        <p className="pad-note" aria-live="polite">{note}</p>
      </div>
    </div>
  );
}
