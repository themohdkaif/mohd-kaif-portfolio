"use client";
import gsap from "gsap";
import { type KeyboardEvent, type MouseEvent, useEffect, useRef, useState } from "react";
import { cases, type Choice, gst } from "@/content/demos";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const time = (s: number) => (calm() ? 0 : s);
const part = (id: string, name: string) => document.querySelectorAll<SVGElement>(`[data-print="${id}"] [data-a="${name}"]`);

/* ---------- Recoup: decide, then see what the rules decide ---------- */
const CHOICES: [Choice, string][] = [["go", "Go ahead"], ["stop", "Stop"], ["ask", "Ask a person"]];

export function RecoupDemo() {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState<Choice | null>(null);
  const [score, setScore] = useState(0);
  const next = useRef<HTMLButtonElement>(null);
  const c = cases[n];

  const act = (rule: Choice, stamp: string) => {
    const arm = part("recoup", "arm"), coin = part("recoup", "coin"), st = part("recoup", "stamp"), dash = part("recoup", "dash");
    const word = st[0].querySelector("text")!;
    gsap.killTweensOf([...arm, ...coin, ...st, ...dash]);
    word.textContent = stamp; word.setAttribute("font-size", stamp.length > 9 ? "35" : "42");
    const tl = gsap.timeline().set([st, dash], { opacity: 0 }).set(st, { x: rule === "go" ? -190 : 0 }).set(coin, { x: 0, opacity: 1 });
    if (rule === "go") tl.to(arm, { rotation: 68, svgOrigin: "443 215", duration: time(0.45), ease: "power3.out" }).to(coin, { x: 330, opacity: 0, duration: time(0.9), ease: "power2.in" }, "<0.15")
      .set(coin, { x: -90 }).to(coin, { x: 0, opacity: 1, duration: time(0.5), ease: "power3.out" });
    else tl.set(arm, { rotation: 40, svgOrigin: "443 215" }).to(arm, { rotation: 0, svgOrigin: "443 215", duration: time(0.5), ease: "bounce.out" }).to(coin, { x: 34, duration: time(0.2), yoyo: true, repeat: 1, ease: "power2.out" }, "<0.1");
    tl.fromTo(st, { scale: 1.7, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: time(0.32), ease: "power4.in" }, rule === "go" ? time(0.3) : time(0.45));
  };
  const choose = (v: Choice) => {
    setPick(v); if (v === c.rule) setScore(score + 1);
    act(c.rule, c.stamp);
    requestAnimationFrame(() => next.current?.focus({ preventScroll: true }));
  };
  const go = () => { if (n === cases.length) setScore(0); setPick(null); setN(n === cases.length ? 0 : n + 1); };

  if (!c) return (
    <div className="demo demo-recoup">
      <div><p className="demo-q f-fraunces font-600">You agreed with the rules {score} out of {cases.length} times.</p></div>
      <div className="demo-side"><p>These are real rules from Recoup’s code. The AI explains what went wrong. The rules decide what happens.</p><button type="button" className="chip chip-on" onClick={go}>Play again</button></div>
    </div>
  );
  return (
    <div className="demo demo-recoup">
      <div>
        <p className="demo-k f-hand font-700">Example {n + 1} of {cases.length}</p>
        <p className="demo-q f-fraunces font-600">{c.q}</p>
      </div>
      <div className="demo-side">
        <div className="chips" role="group" aria-label="What should Recoup do?">
          {CHOICES.map(([v, t]) => <button key={v} type="button" className="chip" data-state={pick && (v === c.rule ? "yes" : v === pick ? "no" : "off")} disabled={!!pick} onClick={() => choose(v)}>{t}</button>)}
        </div>
        <div className="demo-say" aria-live="polite">
          {pick ? <p><b>{pick === c.rule ? "Same as the rules." : "The rules say no."}</b> {c.why}</p> : <p>What should Recoup do?</p>}
        </div>
        {pick && <button ref={next} type="button" className="demo-next" onClick={go}>{n + 1 < cases.length ? "Next example" : "See your score"}</button>}
      </div>
    </div>
  );
}

/* ---------- The Ledger: the same sums as the real app ---------- */
const rs = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const RATE = 2500;

export function LedgerDemo() {
  const [h, setH] = useState(40);
  const [held, setHeld] = useState(true);
  const [paid, setPaid] = useState(false);
  const { work, tax, total, tds, net } = gst(h, RATE, held);

  useEffect(() => { // the drawn invoice follows the numbers
    const t = document.querySelectorAll('[data-print="ledger"] svg text');
    if (t.length < 4) return;
    t[0].textContent = `Example: billed ${rs(total)}`;
    t[1].textContent = rs(net);
    t[3].textContent = tds ? `${rs(tds)} held back as TDS` : "nothing held back";
  }, [total, net, tds]);
  useEffect(() => { if (document.querySelector<HTMLElement>("#ledger")?.dataset.demo) gsap.to(part("ledger", "stamp"), { opacity: paid ? 1 : 0, duration: time(0.15) }); }, [paid]);

  const change = (f: () => void) => { f(); setPaid(false); };
  const stamp = () => {
    setPaid(true);
    gsap.fromTo(part("ledger", "stamp"), { scale: 1.9, transformOrigin: "50% 50%" }, { scale: 1, duration: time(0.32), ease: "power4.in" });
  };
  return (
    <div className="demo demo-ledger">
      <div>
        <label className="demo-hours"><span className="f-serif">{h} hours of work</span><input type="range" min={2} max={80} value={h} onChange={(e) => change(() => setH(+e.target.value))} aria-valuetext={`${h} hours`} /></label>
        <label className="demo-check"><input type="checkbox" checked={held} onChange={() => change(() => setHeld(!held))} /> This client holds back TDS</label>
        <p className="demo-small">Example rate {rs(RATE)} an hour, 18% GST. TDS is 10% of the work, before GST.</p>
      </div>
      <div className="demo-side">
        <dl className="sums">
          <div><dt>Your work</dt><dd>{rs(work)}</dd></div>
          <div><dt>GST added</dt><dd>+ {rs(tax)}</dd></div>
          <div><dt>TDS held back</dt><dd>− {rs(tds)}</dd></div>
          <div className="sums-net"><dt>Reaches the bank</dt><dd>{rs(net)}</dd></div>
        </dl>
        <div className="demo-bar" aria-hidden="true"><i style={{ width: `${(net / total) * 100}%` }} /></div>
        <button type="button" className="chip chip-on" onClick={stamp} aria-live="polite">{paid ? "Paid" : "Stamp it paid"}</button>
      </div>
    </div>
  );
}

/* ---------- PalmPay: hold, choose, hold again ---------- */
const HOLD = 1100;

export function PalmDemo() {
  const [step, setStep] = useState(0);
  const [sum, setSum] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const run = useRef({ frame: 0, p: 0, down: false });
  const at = useRef(step);
  useEffect(() => { at.current = step; }, [step]);

  const show = (p: number) => {
    run.current.p = p;
    btn.current?.style.setProperty("--p", String(p));
    part("palmpay", "vein").forEach((v) => { gsap.killTweensOf(v); v.style.strokeDasharray = "1000"; v.style.strokeDashoffset = String(1000 * (1 - p)); v.style.stroke = p === 1 ? "#E0A33C" : ""; });
  };
  const finish = () => { run.current.down = false; show(1); setStep(at.current + 1); };
  const down = () => {
    if (at.current !== 0 && at.current !== 2) return;
    const r = run.current; if (r.down) return;
    r.down = true; cancelAnimationFrame(r.frame);
    const from = performance.now();
    const tick = (now: number) => { if (!r.down) return; const p = Math.min(1, (now - from) / HOLD); show(p); if (p < 1) r.frame = requestAnimationFrame(tick); else finish(); };
    r.frame = requestAnimationFrame(tick);
  };
  const up = () => { const r = run.current; if (!r.down) return; r.down = false; cancelAnimationFrame(r.frame); gsap.to({ p: r.p }, { p: 0, duration: time(0.3), onUpdate() { if (!run.current.down) show((this.targets()[0] as { p: number }).p); } }); };

  useEffect(() => { // the drawn palm can be held too
    const print = document.querySelector<HTMLElement>('[data-print="palmpay"]')!, off = new AbortController(), s = { signal: off.signal };
    const open = () => document.getElementById("palmpay")?.dataset.demo === "true";
    print.addEventListener("pointerdown", () => { if (open()) down(); }, s);
    print.addEventListener("contextmenu", (e) => { if (open()) e.preventDefault(); }, s);
    ["pointerup", "pointercancel", "blur"].forEach((t) => addEventListener(t, up, s));
    print.addEventListener("pointerleave", up, s);
    const r = run.current;
    return () => { off.abort(); cancelAnimationFrame(r.frame); };
    // oxlint-disable-next-line react/exhaustive-deps -- set up once; the handlers read refs, so they are never stale
  }, []);

  const key = (e: KeyboardEvent) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) down(); } };
  const click = (e: MouseEvent) => { if (e.detail === 0 && (step === 0 || step === 2)) finish(); }; // screen readers press rather than hold
  const pay = (v: number) => { setSum(v); show(0); setStep(2); };
  const again = () => { show(0); setSum(0); setStep(0); };

  const words = ["Hold to scan your palm", "", "Hold again to approve"][step];
  return (
    <div className="demo demo-palm">
      <ol className="palm-steps">
        {["Found by palm", sum ? `The shop asks for ${rs(sum)}` : "The shop enters the amount", "Approved by palm"].map((t, i) => <li key={i} data-done={step > i}>{t}</li>)}
      </ol>
      <div className="demo-side" aria-live="polite">
        {(step === 0 || step === 2) && <>
          <button key="hold" ref={btn} type="button" className="hold-btn" onPointerDown={down} onKeyDown={key} onKeyUp={up} onClick={click} onContextMenu={(e) => e.preventDefault()}><span>{words}</span></button>
          <p className="demo-small">Press and hold here, or on the palm itself. This is a demo: nothing is scanned.</p>
        </>}
        {step === 1 && <>
          <p className="demo-q f-fraunces font-600">Found you. You are the shop now.</p>
          <div className="chips" role="group" aria-label="Amount">{[20, 50, 100].map((v) => <button key={v} type="button" className="chip" onClick={() => pay(v)}>{rs(v)}</button>)}</div>
          <p className="demo-small">The prototype never charges more than ₹100.</p>
        </>}
        {step === 3 && <>
          <p className="demo-q f-fraunces font-600">{rs(sum)} paid. No card, no PIN, no phone.</p>
          <p className="demo-small">An example payment. No money moved.</p>
          <button type="button" className="chip chip-on" onClick={again}>Try again</button>
        </>}
      </div>
    </div>
  );
}
