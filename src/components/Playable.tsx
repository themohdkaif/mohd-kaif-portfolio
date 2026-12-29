"use client";
import { type ReactNode, useRef, useState } from "react";
import { Box, type Vars } from "./ui";

/**
 * A project's explanation, with something to play on its back. Both sides share one space, so turning
 * the sheet never moves the page. While a demo is open, the project's picture acts out what you do.
 */
export function PlayPanel({ label, bg, info, demo, style }: { label: string; bg: ReactNode; info: ReactNode; demo: ReactNode; style: Vars }) {
  const [on, setOn] = useState(false);
  const tab = useRef<HTMLButtonElement>(null);
  const flip = () => { tab.current!.closest<HTMLElement>(".sec")!.dataset.demo = String(!on); setOn(!on); };
  return (
    <>
      <Box x={1104} y={428} w={200} className="play-tab">
        <button ref={tab} type="button" className="foil" aria-pressed={on} onClick={flip}>{on ? "Back to the facts" : label}</button>
      </Box>
      <Box x={120} y={458} w={1200} className="panel" data-panel data-on={on} style={style}>
        {bg}
        <div className="panel-info" inert={on}>{info}</div>
        <div className="panel-demo" inert={!on}>{demo}</div>
      </Box>
    </>
  );
}
