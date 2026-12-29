import { site } from "@/content/site";

const picture = (svg: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; });

/** Draws the signed card as a picture, on the visitor's own device, and saves it there. Nothing is sent. */
export async function saveCard(ink: HTMLCanvasElement) {
  await document.fonts.ready;
  const c = document.createElement("canvas"), g = c.getContext("2d")!;
  c.width = 1600; c.height = 840;
  const face = (sel: string) => getComputedStyle(document.querySelector(sel)!).fontFamily;
  const serif = face(".sign-line"), sans = getComputedStyle(document.body).fontFamily;
  const text = (t: string, x: number, y: number, font: string, color = "#17132F", align: CanvasTextAlign = "left") => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(t, x, y); };
  const rule = (x: number, w: number) => { g.fillStyle = "#17132F"; g.fillRect(x, 560, w, 4); };

  g.fillStyle = "#2A2589"; g.fillRect(0, 0, 1600, 840);
  g.fillStyle = "rgb(15 10 40 / 0.45)"; g.fillRect(72, 78, 1480, 720);
  g.fillStyle = "#F7F0E3"; g.fillRect(56, 56, 1480, 720);
  text(site.quote[1], 130, 190, `400 76px ${serif}`);
  text("Signed by both of us. A friendly hello, not a contract.", 132, 246, `500 28px ${sans}`, "#565073");

  const sig = document.getElementById("sig")!.innerHTML.replace(/var\(--sig,\s*(#[0-9a-f]+)\)/gi, "$1");
  g.drawImage(await picture(`<svg xmlns="http://www.w3.org/2000/svg" width="1112" height="280" viewBox="95 130 556 140">${sig}</svg>`), 130, 382, 600, 151);
  rule(130, 610); rule(840, 610);
  const s = Math.min(600 / ink.width, 240 / ink.height);
  g.drawImage(ink, 845, 562 - ink.height * s, ink.width * s, ink.height * s);
  text("Mohd Kaif", 130, 606, `600 28px ${sans}`, "#565073");
  text(new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }), 840, 606, `600 28px ${sans}`, "#565073");
  text(site.email, 130, 706, `700 36px ${sans}`, "#2A2589");
  text(site.github.replace("https://", ""), 130, 748, `500 26px ${sans}`, "#565073");

  const seal = document.querySelector("[data-seal] svg")!.cloneNode(true) as SVGElement;
  seal.setAttribute("xmlns", "http://www.w3.org/2000/svg"); seal.setAttribute("width", "520"); seal.setAttribute("height", "520");
  g.drawImage(await picture(new XMLSerializer().serializeToString(seal)), 1270, 560, 260, 260);

  const blob = await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/png"));
  const a = document.createElement("a"), url = URL.createObjectURL(blob);
  a.href = url; a.download = "signed-with-mohd-kaif.png"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
