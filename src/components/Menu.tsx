"use client";
import { useEffect, useRef, useState } from "react";

const items = [["Work", "#work"], ["Skills", "#skills"], ["Experience", "#experience"], ["Contact", "#contact"]];

export default function Menu({ resume }: { resume: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); };
  }, [open]);

  return (
    <nav ref={box} aria-label="Main" className="menu">
      <button ref={btn} type="button" className="menu-btn" aria-expanded={open} aria-controls="menu-list" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <ul id="menu-list" data-open={open}>
        {items.map(([t, h]) => <li key={h}><a href={h} onClick={() => setOpen(false)}>{t}</a></li>)}
        <li><a className="menu-cv" href={resume} target="_blank" rel="noopener noreferrer">Résumé<span className="sr-only"> (opens in a new tab)</span></a></li>
      </ul>
    </nav>
  );
}
