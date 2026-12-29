/**
 * \u00a0 is a space that never breaks a line; it keeps the wrapping as designed.
 * Every word and link on the site lives here.
 * Search for "TODO" to find what is still missing.
 */
export type Link = { label: string; href: string };

export const site = {
  name: "Mohd Kaif",
  title: "Mohd Kaif | Full-stack developer",
  description:
    "Full-stack developer in Pune, graduating 2027. I build software that sees, and agents that know when to stop. Open to work.",
  email: "Kaifahmadmohd@gmail.com",
  github: "https://github.com/themohdkaif",
  linkedin: "https://www.linkedin.com/in/the-mohd-kaif",
  quote: ["Anyone can pass the test.", "Build for the day after."],
  quoteBy: "What my sign-language model taught me",
  // The web copy of the CV, without the phone number. To update it, replace public/Mohd_Kaif_Resume.pdf.
  resume: "/Mohd_Kaif_Resume.pdf",
};

export type Project = {
  name: string;
  kind: string;
  /** the one line on the front of a closed folder */
  short?: string;
  phrase: [string, string];
  what: string;
  how: [string, string, string];
  why: string;
  built: string;
  links: Link[];
};

export const projects = {
  recoup: {
    name: "Recoup",
    kind: "Razorpay AI Agents Hackathon",
    phrase: ["Agents that", "stop"],
    what: "Finds money a business is losing to failed payments, abandoned carts, lapsed subscriptions and unpaid invoices, then wins back what it can.",
    how: ["Gemini finds the cause", "Python rules decide", "Razorpay acts, in test mode"],
    why: "Blind retries annoy customers and can break their consent. Recoup acts only when a rule says it is safe. In testing, the rules stepped in 32\u00a0times.",
    built: "Python, FastAPI, SQLite, Gemini, Razorpay, Next.js, TypeScript",
    links: [
      { label: "Watch demo", href: "https://drive.google.com/file/d/18n8LnwtNudhqCKiXXHsoQKK-zCAI_ojq/view?usp=sharing" },
      { label: "Code", href: "https://github.com/themohdkaif/Recoup" },
    ],
  },
  palmpay: {
    name: "PalmPay",
    kind: "Prototype, Razorpay test mode",
    phrase: ["Payments", "by palm"],
    what: "Lets you pay in a shop by showing your palm twice. No card, no PIN and no phone. It keeps 128 numbers, never a photo.",
    how: ["The first scan finds you", "The shop enters the amount", "The second scan approves it"],
    why: "Many rural and underbanked people struggle with PINs and smartphones. A palm is something they always have with them.",
    built: "Python, FastAPI, OpenCV, MediaPipe, scikit-learn, Next.js",
    links: [{ label: "Code", href: "https://github.com/themohdkaif/Palmpay" }],
  },
  ledger: {
    name: "The Ledger",
    kind: "Invoicing for freelancers in India",
    phrase: ["Honest", "invoices"],
    what: "Tracks a freelancer’s hours, turns them into a correct GST invoice, and shows what has actually been paid this year.",
    how: ["Time the work", "Send the right GST invoice", "Stamp it paid"],
    why: "Some clients hold back part of the bill as tax, called TDS. So the total on an invoice is not what reaches the bank.",
    built: "React, TypeScript, Tailwind CSS, GSAP, Vitest",
    links: [
      { label: "Live site", href: "https://the-ledger-omega-nine.vercel.app" },
      { label: "Code", href: "https://github.com/themohdkaif/The_Ledger" },
    ],
  },
  gesture: {
    name: "Gesture Translator",
    kind: "Computer vision, in the browser",
    short: "Hand signs, read aloud",
    phrase: ["Signs that", "speak"],
    what: "Reads Indian Sign Language hand signs through a webcam, builds them into sentences and speaks them aloud.",
    how: ["It finds 21 points on a hand", "A small model reads it", "The browser says it aloud"],
    why: "It helps people who sign and people who don’t understand each other. Nothing to install, and no\u00a0server.",
    built: "React, TensorFlow.js, MediaPipe, Web Speech API",
    // TODO: no public link yet. Add { label: "Code", href: "…" } or a live demo and the button appears by itself.
    links: [],
  },
  flora: {
    name: "FloraVision",
    kind: "Generative AI",
    short: "A photo in, a care plan out",
    phrase: ["Plant", "check-ups"],
    what: "Upload a photo of a plant and get its species, a health check and a care plan. The photo is deleted afterwards.",
    how: ["Upload one photo", "Gemini studies the plant", "Get a PDF care report"],
    why: "Plant owners get a diagnosis and next steps in seconds, even if they don’t know what to search for.",
    built: "Node.js, Express, Gemini, PDFKit",
    links: [{ label: "Code", href: "https://github.com/themohdkaif/FloraVision" }],
  },
  wander: {
    name: "WanderTrips",
    kind: "Generative AI, serverless",
    short: "Your whole trip, planned day by day",
    phrase: ["Trips, not", "tabs"],
    what: "Turns your destination, dates, budget and travel style into a personal plan for every day of the trip.",
    how: ["Answer four questions", "Gemini writes the plan", "Read it day by day"],
    why: "You start from a trip made for you, in place of hours of searching. The API key stays on the server.",
    built: "JavaScript, HTML, CSS, Gemini, Netlify Functions",
    links: [{ label: "Code", href: "https://github.com/themohdkaif/Travel-Planner" }],
  },
} satisfies Record<string, Project>;

export const rules = [
  { title: ["Models diagnose,", "code decides."], text: "In Recoup, AI explains why a\u00a0payment failed. Plain rules\u00a0decide what happens." },
  { title: ["The real world", "is the test."], text: "My sign language model passed its tests, then failed\u00a0on a webcam. So I rebuilt it." },
  { title: ["Only proof", "counts."], text: "Recoup counts a rupee as won back only when a test payment ID proves it." },
];

export const roles = [
  { from: "Jul 2025", to: "Mar 2026", org: "One Acre Farms", role: "Web Development Intern", did: "Built a fruit and vegetable delivery store, with pricing and a working cart" },
  { from: "Dec 2025", to: "Jan 2026", org: "Web Stack Academy", role: "Software Development Intern", did: "Built a music streaming app where the song keeps playing as you browse" },
  { from: "Aug 2024", to: "Jul 2025", org: "Computer Society of India", role: "Technical Associate", did: "Shipped 10+ features to a live research\u00a0platform" },
];

export const wins = [
  { rank: "Top 4", where: "CTAI Foundation Hackathon" },
  { rank: "6th of 200+", where: "Inter-College Hackathon" },
  { rank: "Top 10", where: "Tesco InnovAItion Jam" },
  { rank: "300+", where: "LeetCode problems solved" },
];
