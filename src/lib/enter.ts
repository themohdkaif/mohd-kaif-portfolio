import gsap from "gsap";

const CLEAR = "transform,translate,rotate,scale,opacity,visibility,clipPath,--tape,--stuck";
/** seconds between one card and the next on wide screens, and how much slower than drawn it all plays */
const STEP = 0.28, SLOW = { wide: 1.36, small: 1.45 };

/** An ink line draws the card's edge, colour floods in, the words rise, and the tape presses it to the page. */
function ink(note: HTMLElement) {
  const s = document.createElement("div"), w = note.offsetWidth, h = note.offsetHeight, k = 3;
  s.className = "note-over"; s.setAttribute("aria-hidden", "true");
  Object.assign(s.style, { left: `${note.offsetLeft}px`, top: `${note.offsetTop}px`, width: `${w}px`, height: `${h}px`, transform: getComputedStyle(note).transform });
  const wave = note.querySelector(".wave path")!.getAttribute("stroke"), line = wave === "#E0A33C" ? "#2A2589" : wave; // gold would be too faint on the paper
  s.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path pathLength="100" fill="none" stroke="${line}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M${k} ${h * 0.02}C${k + 2} ${h * 0.4} ${k - 3} ${h * 0.7} ${k} ${h - k}C${w * 0.4} ${h - k + 3} ${w * 0.7} ${h - k - 3} ${w - k} ${h - k}C${w - k - 3} ${h * 0.6} ${w - k + 3} ${h * 0.3} ${w - k} ${k}C${w * 0.6} ${k - 3} ${w * 0.3} ${k + 3} ${k - 2} ${k}"/></svg>`;
  (note.offsetParent ?? note.parentElement!).append(s);
  const words = [note.querySelector("h3")!, note.querySelector(".wave")!, note.querySelector("p")!];
  return gsap.timeline({ paused: true, onComplete: () => s.remove() })
    .fromTo(s, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0)
    .fromTo(s.querySelector("path"), { strokeDasharray: "0 200" }, { strokeDasharray: "100 200", duration: 0.95, ease: "power2.inOut" }, 0)
    .fromTo(note, { autoAlpha: 0, clipPath: "circle(0% at 0% 0%)", "--tape": 1.7, "--stuck": 0 }, { autoAlpha: 1, duration: 0.01 }, 0.8)
    .to(note, { clipPath: "circle(150% at 0% 0%)", duration: 0.8, ease: "power2.inOut" }, 0.8)
    .fromTo(words, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.11, ease: "power3.out", clearProps: "transform,translate,rotate,scale,opacity" }, 1.12)
    .set(note, { clipPath: "none" }, 1.62).to(s, { opacity: 0, duration: 0.3 }, 1.5)
    .fromTo(note, { "--tape": 1.7, "--stuck": 0 }, { "--tape": 1, "--stuck": 1, duration: 0.22, ease: "power3.in" }, 1.72)
    .to(note, { scale: 0.985, duration: 0.07, ease: "power2.out" }, 1.92).to(note, { scale: 1, duration: 0.25, ease: "power2.out" }, 1.99)
    .set(note, { clearProps: CLEAR }); // hands the note back to its hover lift
}

/** Hides the notes, then inks each one in when asked. */
export function inkNotes(notes: HTMLElement[], wide: boolean) {
  const runs: gsap.core.Animation[] = [], slow = wide ? SLOW.wide : SLOW.small;
  gsap.set(notes, { autoAlpha: 0 });
  return {
    play: (i: number) => { const tl = ink(notes[i]).timeScale(1 / slow); runs.push(tl, gsap.delayedCall(wide ? i * STEP * slow : 0, () => tl.play())); },
    clear: () => {
      runs.forEach((r) => r.kill());
      document.querySelectorAll(".note-over").forEach((e) => e.remove());
      gsap.set(notes, { clearProps: CLEAR });
      gsap.set(notes.flatMap((n) => [...n.querySelectorAll("h3, .wave, p")]), { clearProps: "transform,translate,rotate,scale,opacity" });
    },
  };
}
