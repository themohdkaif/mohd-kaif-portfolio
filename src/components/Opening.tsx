import { site } from "@/content/site";
import { Mark } from "./Mark";
import strokes from "@/content/strokes.json";
import { Art, artBody } from "@/lib/art";
import Menu from "./Menu";
import RealWorldSwitch from "./RealWorldSwitch";
import { At, Box, Btn, Ink, Section, Vars } from "./ui";

export function SignatureSymbol() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <symbol id="sig" viewBox="95 130 556 140" dangerouslySetInnerHTML={{ __html: artBody("signature").replace(/fill="[^"]*"/, 'style="fill:var(--sig,#2A2589)"') }} />
      <defs>
        {/* hot-foil gold: the accent, with the light and dark bands real foil has */}
        <linearGradient id="foil" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="190" y2="430" spreadMethod="reflect">
          <stop offset="0" stopColor="#DB9C35" /><stop offset=".4" stopColor="#E0A33C" /><stop offset=".58" stopColor="#E7B45C" /><stop offset=".76" stopColor="#E0A33C" /><stop offset="1" stopColor="#D99A33" />
        </linearGradient>
        <linearGradient id="foil-tag" x1="0" y1="0" x2="1" y2=".5">
          <stop offset="0" stopColor="#DE9F38" /><stop offset=".5" stopColor="#E1A540" /><stop offset=".72" stopColor="#E8B660" /><stop offset="1" stopColor="#DD9E37" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export const Signature = ({ className = "" }: { className?: string }) => (
  <svg className={className} viewBox="95 130 556 140" aria-hidden="true" focusable="false"><use href="#sig" x="95" y="130" width="556" height="140" /></svg>
);

/* The signature is revealed by masks that follow the real pen strokes. */
function Signing({ id, t }: { id: string; t: string }) {
  return (
    <g transform={t} data-sig>
      <mask id={id} maskUnits="userSpaceOnUse" x="90" y="120" width="570" height="160">
        {strokes.d.map((d) => <path key={d.slice(0, 24)} data-stroke d={d} fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />)}
      </mask>
      <g mask={`url(#${id})`}>
        <use href="#sig" x="95" y="130" width="556" height="140" />
        <use href="#sig" x="95" y="130" width="556" height="140" className="wet" />
      </g>
    </g>
  );
}

export function Hero() {
  return (
    <Section id="hero" h={872} bg="#F7F0E3" label="name">
      <header className="nav">
        <a href="#top" className="nav-sig" aria-label="Mohd Kaif, back to top"><Signature /></a>
        <Menu resume={site.resume} />
      </header>
      <h1 id="name" className="sr-only">Mohd Kaif</h1>
      <svg className="ink only-wide" data-inkset="wide" viewBox="0 0 1440 872" aria-hidden="true" focusable="false">
        <Signing id="sm-w" t="translate(-33.5 -151) scale(2.02)" />
      </svg>
      <Ink id="hero" className="ink-wide" />
      <svg className="ink ink-small only-small" data-inkset="small" viewBox="0 0 390 400" aria-hidden="true" focusable="false">
        <Signing id="sm-s" t="translate(-28.8 0) scale(.6)" />
        <path data-ink stroke="#2A2589" style={{ "--sw": 3 } as Vars} d="M357 86C384 82 384 190 330 190C240 190 160 196 90 190C66 184 74 168 84 178C90 196 17.3 208 17.3 308V2400" />
      </svg>
      <div className="hero-copy">
        <At y={446} s={27} className="font-650 hero-role">Full-stack developer, graduating 2027</At>
        <p className="at at-c f-serif hero-head" style={{ "--y": 530, "--s": 74, "--lh": 76 / 74 } as Vars}>
          I build software that <em>sees</em>, and agents <br className="only-wide" />that know when to <Mark kind="ring" color="#98233A"><em>stop</em></Mark>.
        </p>
        <Box x={622} y={634} w={196} h={53} className="open hero-open">
          <OpenShape /><p>Open to work</p>
        </Box>
        <Box x={538} y={704} className="btns hero-btns">
          <Btn href="#work" bg="#E0A33C" fg="#17132F" w={178}>See my work</Btn>
          <Btn href={`mailto:${site.email}`} bg="#F7F0E3" fg="#17132F" line="#17132F" w={170}>Email me</Btn>
        </Box>
        <At y={816} s={22} className="f-hand font-500 text-mut hero-follow">Follow the line. It’s going somewhere.</At>
      </div>
      <Pen kind="blue" className="pen-rest" />
    </Section>
  );
}

export const OpenShape = () => (
  <svg viewBox="622 704 196 53" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M624 711C680 705 760 708 814 704L818 751C750 755 690 750 622 757Z" fill="url(#foil-tag)" /></svg>
);

export function Pen({ kind, className = "", ...rest }: { kind: "blue" | "navy"; className?: string; [k: string]: unknown }) {
  return <span className={`pen ${className}`} aria-hidden="true" {...rest}><Art name={`pen-${kind}`} /></span>;
}

export function Me() {
  return (
    <div className="hold" data-hold><div className="held">
    <Section id="me" h={832} bg="#EAE0CE" ink="me" label="im">
      <h2 id="im" className="sr-only">I’m Kaif</h2>
      <Art name="figure" className="figure" />
      <div className="me-copy">
        <div>
          <At x={120} y={150} s={24} className="font-700">Final-year student<span className="only-small me-city">, Pune</span></At>
          <At x={120} y={182} s={21}>Computer Engineering, 2027<span className="only-small">. CGPA{"\u00a0"}8.74</span></At>
          <At x={120} y={212} s={21} className="only-wide">CGPA 8.74</At>
        </div>
        <div className="me-top">
          <At r={120} y={150} s={24} className="font-700">Full-stack developer</At>
          <At r={120} y={182} s={21}>Pune, India</At>
        </div>
      </div>
      <span aria-hidden="true" className="mline mline-r me-line" style={{ "--lc": "#2A2589" } as Vars} />
    </Section>
    </div></div>
  );
}

export function RealWorld() {
  return (
    <Section id="real" h={820} bg="#17132F" fg="#F7F0E3" ink="toggle" line={{ shape: "turn", color: "#E0A33C" }} label="real-h">
      <RealWorldSwitch />
      <blockquote className="quote">
        <p className="at at-c f-serif real-1" style={{ "--y": 616, "--s": 62 } as Vars}>“{site.quote[0]}</p>
        <p className="at at-c f-serif real-2" style={{ "--y": 690, "--s": 62 } as Vars}><em>{site.quote[1]}”</em></p>
        <At y={752} s={22} className="real-by">{site.quoteBy}</At>
      </blockquote>
    </Section>
  );
}
