import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { readHold } from "./hold";

/**
 * The pen and the ink line.
 *
 * The signature strokes and every stretch of the line are sampled into one long table of nib
 * positions. Each row knows the scroll depth (`at`) at which the nib should be there, so the
 * drawing is always in step with the scroll, in both directions, and never takes scrolling over.
 */
type Piece = { el: SVGPathElement; len: number; copies: SVGPathElement[]; sig: boolean };
type Row = { at: number; x: number; y: number; piece: number; s: number; lift: number; lean: number; size: number; held?: boolean };

const EYE = 0.56; // where on the screen the nib likes to be
const STEP = 9;

let signed = 0; // 0 to 1: how much of the signature is written; it stays written
const RUN = 1000;

export function startInk(wide: boolean) {
  const page = document.getElementById("page")!;
  const pen = page.querySelector<HTMLElement>("[data-pen]")!;
  const shadow = pen.querySelector<SVGGElement>('[data-a="shadow"]')!;
  const sw = page.querySelector("[data-switch]");
  let hold = readHold();
  let pieces: Piece[] = [];
  let rows: Row[] = [];
  let a0 = 0, cur = 0, shown = -1, switchAt = 0, last = "";
  let ang = 30, size = 0.95, lift = 0;

  /* walking along a curve is the slowest step, and the page is measured again whenever its height changes,
     so the points of each curve are kept: only where they sit on the page is worked out again */
  const walked = new Map<SVGPathElement, { d: string | null; len: number; n: number; pts: { s: number; x: number; y: number }[] }>();
  const walk = (el: SVGPathElement, k: number) => {
    const d = el.getAttribute("d"), old = walked.get(el), len = old?.d === d ? old.len : el.getTotalLength();
    const n = Math.max(3, Math.ceil((len * k) / STEP));
    if (old?.d === d && old.n === n) return old;
    const pts = Array.from({ length: n + 1 }, (_, i) => { const s = (len * i) / n, p = el.getPointAtLength(s); return { s, x: p.x, y: p.y }; });
    const now = { d, len, n, pts };
    walked.set(el, now);
    return now;
  };
  const sample = (el: SVGPathElement, origin: DOMRect) => {
    const m = el.getScreenCTM()!, { len, pts } = walk(el, Math.hypot(m.a, m.b) || 1);
    return { len, pts: pts.map((p) => ({ s: p.s, x: p.x * m.a + p.y * m.c + m.e - origin.left, y: p.x * m.b + p.y * m.d + m.f - origin.top })) };
  };

  function measure() {
    pieces.forEach((p) => [p.el, ...p.copies].forEach(clear));
    pieces = []; rows = []; hold = readHold();
    const o = page.getBoundingClientRect(), vh = window.innerHeight, u = Math.min(page.clientWidth, 1920) / 1440;
    const bottom = o.height;

    /* 1. the signature: signed once, as the page opens; from there on scrolling moves the pen */
    const set = page.querySelector(`[data-inkset="${wide ? "wide" : "small"}"]`)!;
    const strokes = [...set.querySelectorAll<SVGPathElement>("[data-stroke]")];
    const sig: (Omit<Row, "at"> & { cost: number })[] = [];
    let cost = 0, prev: { x: number; y: number } | null = null, unit = 1;
    strokes.forEach((el) => {
      const { len, pts } = sample(el, o);
      const piece = pieces.push({ el, len, copies: [], sig: true }) - 1;
      const big = wide ? 0.95 : 1;
      if (prev) { // lift, travel, touch down
        const a = prev, b = pts[0], d = Math.hypot(b.x - a.x, b.y - a.y);
        for (let i = 1; i < 6; i++) { cost += (d * 0.6 + 30 * unit) / 6; const t = i / 6; sig.push({ cost, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, piece, s: 0, lift: Math.sin(t * Math.PI), lean: 0, size: big }); }
      } else unit = Math.max(0.35, u);
      pts.forEach((p, i) => {
        const a = pts[i - 1] ?? p, b = pts[i + 1] ?? p;
        const turn = Math.abs(Math.atan2((p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x), (p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y)) || 0);
        cost += Math.hypot(p.x - a.x, p.y - a.y) + turn * 26 * unit; // hands slow down in the curves
        sig.push({ cost, x: p.x, y: p.y, piece, s: p.s, lift: 0, lean: gsap.utils.clamp(-1, 1, (b.x - a.x) / 18) * 3, size: big });
      });
      prev = pts[pts.length - 1];
    });

    /* 2. the line, section by section */
    const secs = wide ? [...page.querySelectorAll<HTMLElement>("[data-sec]")] : [page.querySelector<HTMLElement>("#hero")!];
    const lineStart = { v: 0 };
    secs.forEach((sec) => {
      const els = [...sec.querySelectorAll<SVGPathElement>("[data-ink]")].filter((e) => !!e.closest(".only-small") === !wide);
      if (!els.length) return;
      if (wide) els.splice(1, 0, ...sec.querySelectorAll<SVGPathElement>("[data-mark]")); // the words the pen goes to mark
      const held = hold.held.contains(sec);
      // the held screen may be measured half way through its hold: take that shift out again
      const shift = held ? hold.held.getBoundingClientRect().top - hold.hold.getBoundingClientRect().top : 0;
      const r = sec.getBoundingClientRect(), top = r.top - o.top - shift, end = top + r.height;
      const local: (Omit<Row, "at"> & { cost: number })[] = [];
      let c = 0, firstEnd = 0, before: { x: number; y: number } | null = null;
      els.forEach((el, n) => {
        const mark = el.hasAttribute("data-mark"), host = mark ? el.closest<HTMLElement>(".phrase, [data-note]") : null, was = host?.style.transform;
        if (host) host.style.transform = ""; // measure the words where they will rest, not where they fly in from
        const { len, pts } = sample(el, o);
        if (host) host.style.transform = was!;
        if (shift) pts.forEach((p) => { p.y -= shift; });
        const copies = n === 0 ? [...sec.querySelectorAll<SVGPathElement>("[data-ink-copy]")] : [];
        const piece = pieces.push({ el, len, copies, sig: false }) - 1;
        if (before) { // the pen hops over whatever sits between two stretches
          const a = before, b = pts[0], d = Math.hypot(b.x - a.x, b.y - a.y);
          for (let i = 1; i < 12; i++) { c += (d * 0.14) / 12; const t = i / 12; local.push({ cost: c, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, piece, s: 0, lift: Math.sin(t * Math.PI), lean: 0, size: 0.6 }); }
        }
        pts.forEach((p, i) => {
          if (p.y > end + 2) return; // the small-screen line runs on past its section
          const a = pts[i - 1] ?? p, dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy) || 1;
          c += mark ? d * 0.45 : Math.abs(dy) + Math.abs(dx) * 0.2;
          const flat = Math.abs(dx) / d;
          const hero = sec.id === "hero";
          // a narrow, upright pen in the margins, so it never covers words
          local.push({ cost: c, x: p.x, y: p.y, piece, s: p.s, lift: 0, lean: -22 + flat * 20, size: wide ? (hero || mark ? 0.71 : 0.42) : 0.8 });
        });
        if (n === 0) firstEnd = c;
        before = pts[pts.length - 1];
      });
      let from = top, to = end;
      if (sec.id === "hero") { from = Math.max(local[0].y, EYE * vh + 40); to = Math.max(end, from + 200); lineStart.v = from; }
      if (sec.id === "contact") to = Math.max(from + 40, bottom - (1 - EYE) * vh - 24); // always finished by the end of the page
      const total = c || 1;
      if (sec.id === "real") switchAt = -1;
      local.forEach((q) => {
        let at = from + (q.cost / total) * (to - from);
        if (held) { // while the screen holds, the pen takes the rest of its first stretch slowly, up to the figure
          const a = hold.start + EYE * vh, e = from + (firstEnd / total) * (to - from), H = hold.length;
          if (at > a || q.cost > firstEnd) at = e > a ? (q.cost <= firstEnd ? a + ((at - a) / (e - a)) * H : a + H + ((at - e) / (to - e)) * (to - a)) : at + H;
        }
        if (sec.id === "real" && switchAt < 0 && q.lift > 0) switchAt = at;
        rows.push({ ...q, at, held });
      });
    });
    a0 = EYE * vh; const total = sig[sig.length - 1].cost;
    rows.unshift(...sig.map((q) => ({ ...q, at: a0 - RUN + (q.cost / total) * RUN })));
    for (let i = 1; i < rows.length; i++) if (rows[i].at < rows[i - 1].at) rows[i].at = rows[i - 1].at;

    pieces.forEach((p) => [p.el, ...p.copies].forEach((e) => { e.style.strokeDasharray = `${p.len} ${p.len + 40}`; }));
    shown = -1; last = "";
  }

  const clear = (e: SVGPathElement) => { e.style.strokeDasharray = ""; e.style.strokeDashoffset = ""; e.style.visibility = ""; };
  const ink = (p: Piece, s: number) => [p.el, ...p.copies].forEach((e) => {
    e.style.visibility = s <= 0 ? "hidden" : "visible";
    e.style.strokeDashoffset = String(Math.max(0, p.len - s));
  });

  function draw(dt: number) {
    let lo = 0, hi = rows.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (rows[m].at < cur) lo = m + 1; else hi = m; }
    const b = rows[lo], a = rows[Math.max(0, lo - 1)], t = b.at > a.at ? gsap.utils.clamp(0, 1, (cur - a.at) / (b.at - a.at)) : 1;
    const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
    const s = a.piece === b.piece ? a.s + (b.s - a.s) * t : b.s;

    if (shown !== b.piece) {
      if (shown < 0) pieces.forEach((p, i) => ink(p, i < b.piece ? p.len : 0));
      else for (let i = Math.min(shown, b.piece); i <= Math.max(shown, b.piece); i++) ink(pieces[i], i < b.piece ? pieces[i].len : 0);
      shown = b.piece;
    }
    ink(pieces[b.piece], cur >= rows[rows.length - 1].at ? pieces[b.piece].len : s);

    // the hand: angle, size and height ease towards their targets, so nothing snaps
    const f = 1 - Math.exp(-dt * 9), done = cur >= rows[rows.length - 1].at - 1 && wide;
    ang += (30 + b.lean - ang) * f;
    size += (b.size - size) * f;
    lift += ((done ? 1.4 : b.lift) - lift) * (1 - Math.exp(-dt * 16));
    const u = Math.min(page.clientWidth, 1920) / 1440, k = (wide ? 0.95 * u : 0.34) * (size / 0.95), h = lift * 46 * k;
    // on the held screen the pen rides with that screen, so it stays as still as the picture
    const home = b.held ? hold.held : page;
    if (pen.parentElement !== home) home.append(pen);
    const top = b.held ? hold.top : 0;
    const now = `translate(${x.toFixed(1)}px,${(y - top - h).toFixed(1)}px) rotate(${ang.toFixed(2)}deg) scale(${(size / 0.95).toFixed(3)})`;
    if (now !== last) {
      pen.style.transform = last = now;
      // the shadow slips away from the nib as the pen leaves the paper
      shadow.style.transform = `translate(${(lift * 34).toFixed(1)}px,${(lift * 16).toFixed(1)}px) rotate(7deg)`;
      shadow.style.opacity = (0.3 - lift * 0.1).toFixed(3);
      pen.style.opacity = done ? "0" : "1"; // at the card, the pen becomes yours
    }
  }

  let on: boolean | null = null;
  function tick(_: number, ms: number) {
    if (!rows.length) return;
    const goal = signed < 1 ? a0 - RUN * (1 - signed) : window.scrollY + EYE * window.innerHeight, gap = goal - cur, dt = Math.min(ms, 50) / 1000;
    if (signed === 1 && Math.abs(gap) > window.innerHeight * 2.5) cur = goal - Math.sign(gap) * window.innerHeight * 0.4; // a jump link: catch up nearby
    cur += (goal - cur) * (1 - Math.exp(-dt * 8));
    if (Math.abs(goal - cur) < 0.2) cur = goal;
    draw(dt);
    const next = cur > switchAt;
    if (sw && wide && next !== on) { on = next; sw.dispatchEvent(new CustomEvent("ink:switch", { detail: on })); }
  }

  measure();
  if (window.scrollY > window.innerHeight * 0.5) signed = 1;
  cur = signed < 1 ? a0 - RUN * (1 - signed) : window.scrollY + EYE * window.innerHeight;
  draw(1);

  // fresh ink is wet and bright; it dries to its real colour once the name is signed
  const dry = () => document.documentElement.classList.add("signed");

  /* sign the name once the opening is over; scrolling on hurries the hand, never blocks */
  const hand = { v: signed };
  const signing = gsap.to(hand, { v: 1, duration: 2.3 * (1 - signed) + 0.01, ease: "sine.inOut", paused: true, onUpdate: () => { signed = hand.v; }, onComplete: () => { signed = 1; dry(); } });
  const begin = () => signing.play();
  const hurry = () => { if (window.scrollY > 30) signing.timeScale(4); };
  if ((window as unknown as { __hello?: boolean }).__hello) begin(); else window.addEventListener("hello:done", begin, { once: true });
  window.addEventListener("scroll", hurry, { passive: true });
  pen.style.visibility = "visible";
  if (!wide) pen.style.setProperty("--pk", "0.34px"); else pen.style.removeProperty("--pk");
  gsap.ticker.add(tick);
  ScrollTrigger.addEventListener("refresh", measure);

  /* on small screens the switch flips when it comes into view */
  const st = !wide && sw ? ScrollTrigger.create({ trigger: sw, start: "center 57%", onToggle: (s) => sw.dispatchEvent(new CustomEvent("ink:switch", { detail: s.isActive || s.progress > 0 })), end: "max" }) : null;
  if (st) sw!.dispatchEvent(new CustomEvent("ink:switch", { detail: st.progress > 0 }));

  return () => {
    signing.kill();
    if (pen.parentElement !== page) page.append(pen);
    window.removeEventListener("hello:done", begin);
    window.removeEventListener("scroll", hurry);
    gsap.ticker.remove(tick);
    ScrollTrigger.removeEventListener("refresh", measure);
    st?.kill();
    pieces.forEach((p) => [p.el, ...p.copies].forEach(clear));
    ["transform", "opacity", "visibility", "--pk"].forEach((v) => pen.style.removeProperty(v));
    shadow.style.transform = shadow.style.opacity = "";
    sw?.dispatchEvent(new CustomEvent("ink:switch", { detail: true }));
  };
}
