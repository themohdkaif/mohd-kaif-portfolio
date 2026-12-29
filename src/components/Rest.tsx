import { roles, rules, site, wins } from "@/content/site";
import { Art } from "@/lib/art";
import { Mark } from "./Mark";
import { OpenShape, Pen, Signature } from "./Opening";
import SignPad from "./SignPad";
import { At, Box, Btn, Section, Vars, Wave } from "./ui";

const NOTES = [
  { x: 112, y: 300, r: -3, bg: "#2A2589", fg: "#F7F0E3", u: "#E0A33C" },
  { x: 532, y: 372, r: 2.2, bg: "#E0A33C", fg: "#17132F", u: "#98233A" },
  { x: 952, y: 290, r: -1.8, bg: "#A9C3D3", fg: "#17132F", u: "#2A2589" },
];

export function Rules() {
  return (
    <Section id="rules" h={860} bg="#F7F0E3" ink="rules" line={{ shape: "lr", color: "#2A2589" }} label="rules-h">
      <At as="h2" id="rules-h" x={120} y={150} s={84} className="f-hand font-700 text-ink hand-h">My rules</At>
      <Wave color="#98233A" w={340} sw={6} className="box rules-wave" data-wave="" />
      <ul className="notes">
        {rules.map((r, i) => {
          const n = NOTES[i];
          return (
            <Box as="li" key={r.text} x={n.x} y={n.y} w={380} h={366} className="note" data-note style={{ "--rot": `${n.r}deg`, background: n.bg, color: n.fg }}>
              <h3 className="f-display font-800">{r.title[0]} <br className="only-wide" />{r.title[1]}{i === 2 && <Mark kind="tick" color="#98233A" />}</h3>
              <Wave color={n.u} w={150} sw={5} />
              <p>{r.text}</p>
            </Box>
          );
        })}
      </ul>
    </Section>
  );
}

type Tag = [name: string, x: number, string: number, bg: string, fg: string];
const N = "#17132F", P = "#F7F0E3", W = "#FCF7EE", R = "#98233A", B = "#2A2589", M = "#E0A33C";
const RAILS: { name: string; y: number; head: number; rows: Tag[][] }[] = [
  { name: "Languages", y: 166, head: 112, rows: [[["Python", 210, 78, N, P], ["Java", 440, 132, W, N], ["C++", 660, 66, R, W]], [["TypeScript", 910, 128, B, W], ["JavaScript", 1200, 84, M, N]]] },
  { name: "Web and data", y: 590, head: 536, rows: [[["React", 150, 80, B, W], ["Next.js", 342, 134, R, W]], [["Node.js", 530, 70, W, N], ["FastAPI", 738, 130, N, P]], [["MongoDB", 944, 72, M, N], ["SQL", 1130, 130, R, W], ["Git", 1284, 84, W, N]]] },
  { name: "AI and vision", y: 1014, head: 960, rows: [[["Gemini", 200, 80, B, W], ["MediaPipe", 440, 136, W, N]], [["OpenCV", 678, 62, R, W], ["TensorFlow.js", 978, 132, N, P]], [["scikit-learn", 1244, 70, M, N]]] },
];
const TILT = [-5, 4, -3, 5, -4, 3, -3];

export function Skills() {
  return (
    <>
      <Section id="skills" h={820} bg="#A9C3D3" ink="ts" label="skills-h" className="title-sec">
        <h2 id="skills-h" className="sr-only">Skills</h2>
        <Art name="title-skills" className="title-art" />
        <At y={768} s={38} className="f-hand font-700 title-sub">The tools I build with</At>
      </Section>
      <Section id="tools" h={1520} bg="#E3BFBA" ink="skills" line={{ shape: "l", color: "#2A2589" }}>
        {RAILS.map((g) => {
          let i = 0;
          return (
            <div key={g.name} className="rail">
              <At as="h3" x={120} y={g.head} s={44} className="f-hand font-700 rail-h">{g.name}</At>
              {g.rows.map((row) => (
                <div key={row[0][0]} className="rail-row">
                  <svg className="only-small rail-rope" viewBox="0 0 330 16" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 2Q165 22 330 2" fill="none" stroke="#2A2589" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /></svg>
                  <ul>
                    {row.map(([name, x, l, bg, fg]) => {
                      const y = Math.round(g.y + 66 * Math.sin(((x - 60) / 1320) * Math.PI));
                      const w = Math.max(118, name.length * 18 + 50 + (name === "MongoDB" || name === "OpenCV" ? 18 : 0));
                      return (
                        <li key={name} className="tag" data-tag style={{ "--x": x, "--y": y, "--l": l, "--w": w, "--rot": `${TILT[i++]}deg`, "--bg": bg, "--fg": fg } as Vars}>
                          <span className="tag-swing"><span className="tag-body">{name}</span></span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          );
        })}
        <At y={1402} s={30} className="font-600 tools-note">MediaPipe reads hands in two of my projects. Gemini powers three.</At>
      </Section>
    </>
  );
}

const STAMPS = [["#98233A", -3], ["#2A2589", 2], ["#1F5C46", -2], ["#17132F", 3]] as const;

export function Experience() {
  return (
    <>
      <Section id="experience" h={800} bg="#98233A" fg="#F7F0E3" ink="te" label="exp-h" className="title-sec title-exp">
        <h2 id="exp-h" className="sr-only">Experience</h2>
        <Art name="title-experience" className="title-art" />
        <At y={722} s={38} className="f-hand font-700 title-sub">Three roles, and what I shipped in each</At>
      </Section>
      <Section id="roles" h={1010} bg="#F7F0E3" ink="exp" line={{ shape: "l", color: "#2A2589" }}>
        <ol className="roles">
          {roles.map((r, i) => (
            <li key={r.org} data-role>
              <p className="at f-serif role-when" style={{ "--x": 180, "--y": 142 + i * 180, "--s": 42, "--lh": 1 } as Vars}>{r.from} <br className="only-wide" />to {r.to}</p>
              <At as="h3" x={404} y={140 + i * 180} s={39} className="f-display font-800 role-org">{r.org}</At>
              <At x={406} y={180 + i * 180} s={24} className="font-550 text-mut role-role">{r.role}</At>
              <At x={914} y={138 + i * 180} s={23.5} lh={34 / 23.5} w={425} className="role-did">{r.did}</At>
              {i < 2 && (
                <svg className="box only-wide" viewBox="180 220 1150 24" style={{ "--x": 180, "--y": 220 + i * 180, "--w": 1150 } as Vars} aria-hidden="true" focusable="false" data-rule="">
                  <path d="M180 232C500 224 900 238 1330 228" fill="none" stroke="#2A2589" strokeWidth="3" strokeLinecap="round" pathLength={1000} />
                </svg>
              )}
            </li>
          ))}
        </ol>
        <At as="h3" x={180} y={694} s={46} className="f-hand font-700 text-ink wins-h">Achievements</At>
        <ul className="wins">
          {wins.map((w, i) => (
            <Box as="li" key={w.where} x={180 + i * 294} y={740} w={274} h={166} className="win-slot" data-win style={{ "--rot": `${STAMPS[i][1]}deg`, "--sc": STAMPS[i][0], "--ns": w.rank.length > 8 ? 43 : 56 }}>
              <i className="win-shade" aria-hidden="true" />
              <div className="win"><b className="f-display">{w.rank}</b><span>{w.where}</span></div>
            </Box>
          ))}
        </ul>
      </Section>
    </>
  );
}

export function Contact() {
  return (
    <Section id="contact" h={960} bg="#2A2589" fg="#F7F0E3" ink="end" line={{ shape: "l", color: "#E0A33C" }} label="contact-h">
      <At as="h2" id="contact-h" y={250} s={168} lh={1} className="f-display font-800 end-h">Your turn to sign.</At>
      <Box x={250} y={340} w={940} h={372} className="sign" data-signcard>
        <div className="sign-me">
          <At x={62} y={80} s={44} className="f-serif sign-line">One developer, ready to start.</At>
          <Box x={59} y={95} w={165} h={44} className="open sign-open"><OpenShape /><p>Open to work</p></Box>
          <Box x={28} y={163} w={456} className="sign-sig"><Signature /></Box>
          <Box x={62} y={269} w={388} className="sign-rule" />
          <At x={62} y={304} s={22} className="font-600 text-mut sign-lab">Me</At>
        </div>
        <SignPad pen={<Pen kind="navy" className="pen-yours" data-yourpen="" />} />
        <Box x={792} y={216} w={239} className="seal" data-seal><Art name="seal" /></Box>
      </Box>
      <Box x={520} y={776} className="btns end-btns">
        <Btn href={`mailto:${site.email}`} bg="#E0A33C" fg="#17132F" w={200}>Email me</Btn>
        <Btn href={site.resume} bg="transparent" fg="#F7F0E3" line="#F7F0E3" w={184}>Résumé</Btn>
      </Box>
      <footer>
        <At x={58} y={916} s={20} className="font-600">Mohd Kaif, Pune, India</At>
        <ul className="foot">
          <li><a href={site.github} target="_blank" rel="noopener noreferrer">GitHub<span className="sr-only"> (opens in a new tab)</span></a></li>
          <li><a href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn<span className="sr-only"> (opens in a new tab)</span></a></li>
          <li><a href="#top">Back to top</a></li>
        </ul>
      </footer>
    </Section>
  );
}
