import { projects, type Project } from "@/content/site";
import { Art } from "@/lib/art";
import { LedgerDemo, PalmDemo, RecoupDemo } from "./Demos";
import { Folder } from "./Folder";
import { Mark } from "./Mark";
import { PlayPanel } from "./Playable";
import { At, Box, ProjectLinks, Section, Steps, type Vars, Wave } from "./ui";
import type { ReactNode } from "react";

export function ProjectsTitle() {
  return (
    <Section id="work" h={786} bg="#2A2589" ink="tp" line={{ shape: "l", color: "#E0A33C" }} label="work-h" className="title-sec title-projects">
      <h2 id="work-h" className="sr-only">Projects</h2>
      <Art name="title-projects" className="title-art" />
      <At y={742} s={36} className="f-hand font-700 text-mar title-sub">Six things I built, and why they exist</At>
    </Section>
  );
}

type LeadProps = {
  id: string; p: Project; left: boolean; bg: string; fg: string; acc: string; line: string;
  font: string; size: number; art: string; panel: string; paper: string; panelY?: number;
  ink: "recoup" | "palm" | "ledger"; widths: number[];
  /** panel colours: text, headings, steps */
  pf: string; ph: string; ps: string; cols: [number, number, number]; serifHeads?: boolean;
  /** the button that turns the sheet over, what is on the back, and the line of the phrase the pen underlines */
  play?: string; demo?: ReactNode; mark: number;
};

/** One project: words, picture, and the three facts on a sheet. */
function LeadBody({ id, p, left, fg, acc, font, size, art, panel, paper, widths, pf, ph, ps, cols, serifHeads, play, demo, mark }: LeadProps) {
  const x = left ? 120 : 660;
  const top = 122 + size * 0.86;
  const y = top + size * 0.93 + size * 0.28 + 46;
  const head = serifHeads ? { s: 34, className: "f-serif ph" } : { s: 27, className: "f-hand font-700 ph" };
  const sheet: Vars = { "--pf": pf, "--ph": ph, "--ps": ps, "--paper": paper };
  const info = (
    <>
          <div>
            <At as="h4" x={cols[0] - 120} y={62} {...head}>What it does</At>
            <At x={cols[0] - 120} y={101} s={19} lh={1.4} w={316} className="ptext">{p.what}</At>
          </div>
          <div>
            <At as="h4" x={cols[1] - 120} y={62} {...head}>How it works</At>
            <Box x={cols[1] - 120} y={84} w={370} className="psteps"><Steps items={p.how} /></Box>
          </div>
          <div>
            <At as="h4" x={cols[2] - 120} y={62} {...head}>Why it matters</At>
            <At x={cols[2] - 120} y={101} s={19} lh={1.4} w={316} className="ptext">{p.why}</At>
          </div>
    </>
  );
  return (
      <article style={{ "--acc": acc, "--ibx": x + 4 } as Vars}>
        <h3 id={`${id}-h`} data-words={play && ""}>
          <At as="span" x={x} y={98} s={42} className="f-hand font-700 ib">I build</At>
          <Wave color={acc} w={138} className="box ib-wave" {...(play ? { "data-wave": "" } : {})} />
          {p.phrase.map((t, i) => (
            <At as="span" key={t} x={x - 4} y={top + i * size * 0.93} s={size} lh={1} className={`${font} phrase`}>{i === mark ? <Mark kind="line" color={acc}>{t}</Mark> : t} </At>
          ))}
        </h3>
        <div data-rise={play && ""}>
          <At x={x} y={y} s={30} className="font-700 pname">{p.name}</At>
          <At x={x} y={y + 32} s={20} className="pkind">{p.kind}</At>
          <Box x={x + 360} y={y - 22} className="btns"><ProjectLinks links={p.links} name={p.name} fg={fg} widths={widths} /></Box>
        </div>
        <Box x={left ? 872 : 128} y={56} w={430} h={348} className="print" data-print={play ? id : undefined} style={{ "--rot": left ? "2.2deg" : "-2.2deg" }}><Art name={art} /></Box>
        {play ? <PlayPanel label={play} bg={<Art name={panel} className="panel-bg" />} style={sheet} demo={demo} info={info} />
          : <Box x={120} y={458} w={1200} className="panel" style={sheet}><Art name={panel} className="panel-bg" /><div className="panel-info">{info}</div></Box>}
        <At y={772} s={19} className="built"><b>Built with</b> <span>{p.built}</span></At>
      </article>
  );
}

function Lead(props: LeadProps) {
  const { id, left, bg, fg, ink, line } = props;
  return (
    <Section id={id} h={832} bg={bg} fg={fg} ink={ink} line={{ shape: left ? "lr" : "rl", color: line }} label={`${id}-h`} className={`lead lead-${id}`}>
      <LeadBody {...props} />
    </Section>
  );
}

export const Leads = () => (
  <>
    <Lead id="recoup" p={projects.recoup} left bg="#EFE6D0" fg="#1C212C" acc="#86281E" line="#86281E" font="f-fraunces font-600" size={98} art="print-recoup" panel="panel-receipt" paper="#FCF7EE" ink="recoup" widths={[160, 96]} pf="#1C212C" ph="#86281E" ps="#86281E" cols={[166, 560, 960]} play="Beat the rules" demo={<RecoupDemo />} mark={1} />
    <Lead id="palmpay" p={projects.palmpay} left={false} bg="#15251D" fg="#EFE8D6" acc="#C9A565" line="#C9A565" font="f-fraunces font-600" size={98} art="print-palmpay" panel="panel-banknote" paper="#EFE8D6" ink="palm" widths={[96]} pf="#15251D" ph="#6F2B2B" ps="#6F2B2B" cols={[166, 560, 960]} play="Pay by palm" demo={<PalmDemo />} mark={1} />
    <Lead id="ledger" p={projects.ledger} left bg="#8A3122" fg="#F5EAD3" acc="#E6B765" line="#E6B765" font="f-serif" size={110} art="print-ledger" panel="panel-invoice" paper="#F1E8D6" ink="ledger" widths={[136, 96]} pf="#1D1B18" ph="#8A3122" ps="#393C78" cols={[182, 572, 964]} serifHeads play="Make an invoice" demo={<LedgerDemo />} mark={0} />
  </>
);

const NONE: Pick<LeadProps, "line" | "ink" | "mark"> = { line: "", ink: "recoup", mark: -1 };

/** Three more, kept in a folder. Each opens full screen, laid out like the big three. */
export function ThreeMore() {
  const g = projects.gesture, f = projects.flora, w = projects.wander;
  return (
    <Section id="more" h={800} bg="#F7F0E3" ink="more" line={{ shape: "turn", color: "#2A2589" }} label="more-h">
      <At as="h2" id="more-h" x={120} y={106} s={62} className="f-hand font-700 hand-h">Three more</At>
      <Folder apps={[
        { id: "gesture", name: g.name, short: g.short!, icon: <Art name="icon-gesture" />,
          page: <LeadBody {...NONE} id="gesture" p={g} left bg="" fg="#17213F" acc="#7E1B2F" font="f-display font-800" size={104} art="print-gesture" panel="panel-receipt" paper="#FCF7EE" widths={[]} pf="#17213F" ph="#98233A" ps="#2A2589" cols={[166, 560, 960]} /> },
        { id: "flora", name: f.name, short: f.short!, icon: <Art name="icon-flora" />,
          page: <LeadBody {...NONE} id="flora" p={f} left={false} bg="" fg="#12382A" acc="#1F5C46" font="f-sora font-800" size={90} art="print-flora" panel="panel-banknote" paper="#EFE8D6" widths={[96]} pf="#12382A" ph="#1F5C46" ps="#1F5C46" cols={[166, 560, 960]} /> },
        { id: "wander", name: w.name, short: w.short!, icon: <Art name="icon-wander" />,
          page: <LeadBody {...NONE} id="wander" p={w} left bg="" fg="#F7F0E3" acc="#E6B765" font="f-display font-800" size={104} art="print-wander" panel="panel-invoice" paper="#F1E8D6" widths={[96]} pf="#1C2C57" ph="#98233A" ps="#2A2589" cols={[182, 572, 964]} /> },
      ]} />
    </Section>
  );
}
