"use client";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

type App = { id: string; name: string; short: string; icon: ReactNode; page: ReactNode };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

/** The words, the picture and the sheet follow their page in, one just behind the other. */
const follow = (page: Element, start: Keyframe, delay: number) =>
  ["h3", "h3 + div", ".print", ".panel", ".built"].forEach((part, i) => page.querySelector(part)?.animate([start, {}], { duration: 700, delay: delay + i * 70, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" }));

/**
 * A phone-style folder. It opens by itself when you reach it; an icon then grows into a full page,
 * and shrinks back into place when you leave. The phone's own back button leaves the page too.
 */
export function Folder({ apps }: { apps: App[] }) {
  const [open, setOpen] = useState(true); // open without scripts, so nothing is ever out of reach
  const [at, setAt] = useState<number | null>(null);
  const [from, setFrom] = useState<number | null>(null); // the page being left, while the next slides in
  const root = useRef<HTMLDivElement>(null), view = useRef<HTMLDialogElement>(null), busy = useRef(false), going = useRef(false), slide = useRef<Animation[]>([]);

  useEffect(() => {
    if (calm()) return;
    const el = root.current!;
    if (el.getBoundingClientRect().top < innerHeight * 0.6) return;
    const first = requestAnimationFrame(() => setOpen(false));
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOpen(true); seen.disconnect(); } }, { rootMargin: "0px 0px -32% 0px" });
    seen.observe(el.querySelector(".fold-mid")!);
    return () => { cancelAnimationFrame(first); seen.disconnect(); };
  }, []);

  /** Grow the icon into the page, or shrink the page back into its icon. Both move as one: the page is cut to the icon's shape while the picture melts into it. */
  const zoom = (i: number, opening: boolean) => {
    const v = view.current!, icon = root.current!.querySelectorAll<HTMLElement>(".app-icon")[i];
    const r = icon.getBoundingClientRect(), d = v.getBoundingClientRect();
    const small = `inset(${r.top}px ${d.width - r.right}px ${d.height - r.bottom}px ${r.left}px round ${r.width * 0.225}px)`, full = "inset(0px 0px 0px 0px round 0px)";
    const ghost = icon.cloneNode(true) as HTMLElement;
    ghost.className = "ghost"; ghost.setAttribute("aria-hidden", "true");
    Object.assign(ghost.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    v.append(ghost);
    const grown = `translate(${d.width / 2 - r.left - r.width / 2}px, ${d.height / 2 - r.top - r.height / 2}px) scale(${Math.max(d.width, d.height) / r.width})`;
    const time: KeyframeAnimationOptions = { duration: opening ? 640 : 500, easing: EASE, fill: "both", direction: opening ? "normal" : "reverse" };
    // played backwards, the same curve would start slowly, so the way back gets its mirror image
    if (!opening) time.easing = "cubic-bezier(1, 0, 0.68, 0.28)";
    const all = [
      v.animate([{ clipPath: small }, { clipPath: full }], time),
      v.animate([{ opacity: 0 }, { opacity: 1 }], { ...time, pseudoElement: "::backdrop" }),
      ghost.animate([{ transform: "none" }, { transform: grown }], time),
      ghost.animate(opening ? [{ opacity: 1 }, { opacity: 1, offset: 0.12 }, { opacity: 0, offset: 0.55 }, { opacity: 0 }] : [{ opacity: 1 }, { opacity: 1, offset: 0.65 }, { opacity: 0 }], { ...time, easing: "linear" }),
    ];
    return { done: Promise.all(all.map((a) => a.finished)).catch(() => {}), clear: () => { all.forEach((a) => a.cancel()); ghost.remove(); } };
  };
  const show = (i: number) => {
    if (busy.current || going.current || view.current!.open) return;
    const v = view.current!;
    setAt(i); setFrom(null); setOpen(true);
    history.pushState(history.state, "");
    v.showModal();
    v.querySelectorAll(".page").forEach((p) => { p.scrollTop = 0; });
    if (!calm()) { const z = zoom(i, true); z.done.then(z.clear); follow(v.querySelectorAll(".page")[i], { opacity: 0, translate: "0 26px" }, 240); }
  };
  const leave = useCallback(async () => {
    const v = view.current!;
    going.current = false;
    if (!v.open || busy.current) return;
    busy.current = true;
    slide.current.forEach((a) => a.finish());
    const i = Number(v.dataset.at);
    if (!calm()) { const z = zoom(i, false); await z.done; v.close(); z.clear(); } else v.close();
    root.current!.querySelectorAll<HTMLElement>(".app")[i].focus({ preventScroll: true });
    setAt(null); setFrom(null); busy.current = false;
  }, []);
  /** The next page slides in over the one before it, which drifts away underneath. */
  useLayoutEffect(() => {
    if (from === null || at === null) return;
    const pages = view.current!.querySelectorAll<HTMLElement>(".page"), time: KeyframeAnimationOptions = { duration: 620, easing: EASE };
    pages[at].scrollTop = 0;
    const moves = [
      pages[at].animate([{ transform: "translateX(100%)" }, { transform: "none" }], time),
      pages[from].animate([{ transform: "none", opacity: 1 }, { transform: "translateX(-28%)", opacity: 0.55 }], { ...time, fill: "forwards" }),
    ];
    slide.current = moves;
    follow(pages[at], { translate: "90px 0" }, 60);
    Promise.all(moves.map((a) => a.finished)).then(() => { slide.current = []; setFrom(null); }).catch(() => {});
    return () => moves.forEach((a) => a.cancel());
  }, [at, from]);
  useEffect(() => { addEventListener("popstate", leave); return () => removeEventListener("popstate", leave); }, [leave]);
  // one step back per page, however fast Escape or the button is pressed, or it would leave the site
  const back = () => { if (going.current || busy.current || !view.current!.open) return; going.current = true; history.back(); };
  const next = () => { if (busy.current || going.current || from !== null) return; if (!calm()) setFrom(at); setAt((at! + 1) % apps.length); };

  const now = at === null ? null : apps[at], after = at === null ? null : apps[(at + 1) % apps.length];
  return (
    <div className="fold" ref={root} data-open={open}>
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- a shortcut for hands; the button below does the same for keyboards */}
      <div className="fold-panel" onClick={() => setOpen(!open)}>
        <i className="fold-mid" aria-hidden="true" />
        <ul inert={!open}>
          {apps.map((a, i) => (
            <li key={a.id} style={{ "--i": i } as CSSProperties}>
              <button type="button" className="app" aria-haspopup="dialog" onClick={(e) => { e.stopPropagation(); show(i); }}>
                <span className="app-icon">{a.icon}</span>
                <span className="app-name">{a.name}</span>
                <span className="app-short">{a.short}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="fold-label" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close the folder" : "Open the folder"}</button>

      <dialog ref={view} className="viewer" data-at={at ?? ""} aria-label={now?.name} onCancel={(e) => { e.preventDefault(); back(); }}>
        <div className="viewer-bar">
          <button type="button" onClick={back}><span aria-hidden="true">‹ </span>All three</button>
          <button type="button" onClick={next}>Next: {after?.name}<span aria-hidden="true"> ›</span></button>
        </div>
        {apps.map((a, i) => (
          <div key={a.id} className={`page page-${a.id}`} role="region" aria-label={a.name} tabIndex={0} hidden={at !== i && from !== i} inert={at !== i} data-slid={from !== null || undefined}>
            <div className="lead"><div className="stage">{a.page}</div></div>
          </div>
        ))}
      </dialog>
    </div>
  );
}
