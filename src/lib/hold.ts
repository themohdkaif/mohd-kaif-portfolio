/**
 * The figure screen is held still (plain sticky positioning, so scrolling is never taken over)
 * while its picture is drawn. These are the numbers the drawing and the pen both need.
 */
export function readHold() {
  const hold = document.querySelector<HTMLElement>("[data-hold]")!, held = hold.firstElementChild as HTMLElement;
  const stick = Math.min(0, parseFloat(getComputedStyle(held).top) || 0);
  const top = hold.getBoundingClientRect().top + window.scrollY;
  const length = hold.offsetHeight - held.offsetHeight;
  return { hold, held, top, start: top - stick, length };
}

/** Fits the held screen to the window, so the whole picture and its words show at once on any screen. */
export function fitHold(wide: boolean) {
  const { held } = readHold(), stage = held.querySelector<HTMLElement>(".stage")!, fig = stage.querySelector<SVGElement>(".figure")!;
  const put = (o: Record<string, string>) => Object.entries(o).forEach(([k, v]) => held.style.setProperty(k, v));
  if (wide) {
    ["--fw", "--fb"].forEach((k) => held.style.removeProperty(k));
    delete held.dataset.tall;
    grow(fig, 1, 712);
    const h = held.offsetHeight, over = Math.max(0, h - window.innerHeight);
    put({ "--mh": `${h}px`, "--over": `${over}px`, "--fit": String(1 - over / h) });
    return;
  }
  /* small screens: the picture is as wide as it can be, and the person grows into the height that is left */
  const w = stage.clientWidth, vh = parseFloat(getComputedStyle(stage).minHeight) || window.innerHeight;
  const room = vh - stage.querySelector<HTMLElement>(".me-copy")!.offsetHeight;
  const high = Math.max(170, Math.min((w * 1.45 * 832) / 1440, room - 14)), k = high / 832, left = (w - k * 1440) / 2;
  const body = Math.max(1, Math.min(1.42, (room - 165) / k / 720)), sky = room - 720 * body * k;
  held.dataset.tall = String(sky > 150); // room above the head for the second line of facts
  grow(fig, body, 712 - (body - 1) * 200);
  put({ "--fw": `${k * 1440}px`, "--fb": `${room}px`, "--over": "0px", "--fit": "1" });
  // the line comes in where the first screen left it, passes behind the figure and leaves on the right
  const x = (n: number) => ((n / 1440) * w - left) / k, a = x(64), b = x(1376), y = 832 - 30 / k, r = 28 / k, q = 24 / k;
  const rail = fig.querySelector('[data-a="rail"]')!;
  rail.setAttribute("d", `M${a} ${832 - room / k - 2}V${y - r}Q${a} ${y} ${a + r} ${y}H${b - q}Q${b} ${y} ${b} ${y + q}V833`);
  rail.setAttribute("stroke-width", String(Math.min(5, Math.max(3, w * 0.007)) / k));
  put({ "--mh": `${held.offsetHeight}px` });
}

/** Scales the person, and everything that belongs to them, up from the bottom edge of the picture. */
function grow(fig: SVGElement, by: number, word: number) {
  const all = (s: string) => fig.querySelectorAll<SVGElement>(s), up = (y: number) => 832 - (832 - y) * by;
  all('[data-b="body"]').forEach((e) => e.setAttribute("transform", `translate(${720 - 300.6 * by} ${up(112)}) scale(${0.52 * by})`));
  all('[data-a="glow"] circle').forEach((e, i) => { e.setAttribute("cy", String(up(i ? 376 : 390))); e.setAttribute("r", String((i ? 336 : 520) * (1 + (by - 1) * 0.6))); });
  all('[data-a="im"]').forEach((e) => { e.setAttribute("x", String(720 - 6 * by)); e.setAttribute("y", String(up(232))); e.setAttribute("font-size", String(67 * by)); });
  all('[data-a="kaif"]').forEach((e) => e.setAttribute("y", String(word)));
  all("clipPath rect").forEach((e) => e.setAttribute("height", String(word + 10)));
  fig.dataset.by = String(by);
}
