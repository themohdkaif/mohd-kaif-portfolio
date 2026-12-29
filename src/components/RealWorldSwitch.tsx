"use client";
import { useLayoutEffect, useRef, useState } from "react";

/** Starts "on", as designed. While animating it waits "off" until the ink line reaches it, then flips. */
export default function RealWorldSwitch() {
  const [on, setOn] = useState(true);
  const touched = useRef(false);
  const ref = useRef<HTMLButtonElement>(null);

  // listens before the pen starts (which also happens in a layout effect), so the first "off" is never missed
  useLayoutEffect(() => {
    const el = ref.current!;
    const arrive = (e: Event) => { if (!touched.current) setOn((e as CustomEvent<boolean>).detail); };
    el.addEventListener("ink:switch", arrive);
    return () => el.removeEventListener("ink:switch", arrive);
  }, []);

  return (
    <div className="real" data-on={on}>
      <i className="flood" aria-hidden="true" />
      <button ref={ref} data-switch type="button" role="switch" aria-checked={on} aria-label="Works in the real world" className="switch" onClick={() => { touched.current = true; setOn(!on); }}><span /></button>
      <h2 id="real-h" className="real-h f-display">
        <span className="real-off" aria-hidden={on}>Works in testing.</span>
        <span className="real-on" aria-hidden={!on}>Works in the real world.</span>
      </h2>
    </div>
  );
}
