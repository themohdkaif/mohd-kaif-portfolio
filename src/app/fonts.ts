import { Bricolage_Grotesque, Fraunces, Instrument_Sans, Instrument_Serif, Shantell_Sans, Sora } from "next/font/google";

const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--ff-display" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--ff-sans" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--ff-serif" });
const hand = Shantell_Sans({ subsets: ["latin"], style: "italic", variable: "--ff-hand" });
const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--ff-fraunces", preload: false });
const sora = Sora({ subsets: ["latin"], variable: "--ff-sora", preload: false });

export const fontVars = [display, sans, serif, hand, fraunces, sora].map((f) => f.variable).join(" ");
