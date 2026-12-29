import Motion from "@/components/Motion";
import Feel from "@/components/Feel";
import Intro from "@/components/Intro";
import { Hero, Me, Pen, RealWorld, SignatureSymbol } from "@/components/Opening";
import { Contact, Experience, Rules, Skills } from "@/components/Rest";
import { Leads, ProjectsTitle, ThreeMore } from "@/components/Work";

export default function Page() {
  return (
    <>
      <a href="#hero" className="skip">Skip to content</a>
      <Intro />
      <SignatureSymbol />
      <main id="page">
        <Hero /><Me /><RealWorld />
        <ProjectsTitle /><Leads /><ThreeMore />
        <Rules /><Skills /><Experience /><Contact />
        <Pen kind="blue" className="pen-live" data-pen="" />
      </main>
      <Motion />
      <Feel />
    </>
  );
}
