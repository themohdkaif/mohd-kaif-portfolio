# Mohd Kaif, portfolio

A one-page portfolio where a pen signs the page and its line runs through every section.
Built with Next.js, TypeScript, Tailwind CSS and GSAP ScrollTrigger. The page is fully static: no server code, no database, no accounts and no environment variables.

## Run it

You need Node.js 20.9 or newer.

    npm ci           # install the exact package versions
    npm run dev      # http://localhost:3000

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you edit |
| `npm run lint` | Checks the code with Oxlint |
| `npm run typecheck` | Checks the types |
| `npm run build` | Makes the production build, as Vercel does |
| `npm run start` | Shows the production build |
| `npm run check` | Lint, types and build in one go. Run it before you publish |

## Change things

| What | Where |
| --- | --- |
| Every word and link | `src/content/site.ts` |
| Drawings (project pictures, figure, pens, seal) | `art/*.svg` |
| The path of the ink line in each section | `src/content/lines.json` |
| Colours, sizes and layout | `src/app/globals.css` |
| Reveals and project pictures acting out | `src/components/Motion.tsx` |
| The Recoup, PalmPay and Ledger demos | `src/components/Demos.tsx`, with their rules and sums in `src/content/demos.ts` |
| The pen's ring, underlines and tick | `src/components/Mark.tsx` |
| Signing the card, the seal and the saved picture | `src/components/SignPad.tsx`, `src/lib/keepsake.ts` |
| The opening "hello" | `src/components/Intro.tsx` |
| Light that follows the mouse, swinging tags, button and picture response | `src/components/Feel.tsx` |
| Security headers | `next.config.ts` |
| The nib pointer | `public/nib*.png`, `src/app/globals.css` |
| Résumé (web copy, no phone number) | `public/Mohd_Kaif_Resume.pdf` |
| How the picture of you holds the screen on phones and tablets | `src/lib/still.ts` |
| How the My rules cards appear, and how fast | `src/lib/enter.ts` |
| The folder of three more projects and their full pages | `src/components/Folder.tsx`, `src/app/folder.css`, `art/icon-*.svg` |
| Glossy, matte, cloth and satin finishes | `src/app/finish.css`, `public/matte.webp`, `public/cloth.webp`, `public/satin.webp` |
| Colours, gold foil, paper grain and shadows | `src/app/globals.css` |
| The pen and the ink line | `src/lib/ink.ts` |

## Good to know

- **Motion**: visitors who turn on "reduce motion" get the finished page straight away, with no animation.
- **Phones**: shorter travel, a lighter ink line and a picture that holds the screen once while it draws.
- **Security headers** are set in `next.config.ts`. The page may only load its own files, so a new outside service (analytics, a video, a form) has to be allowed there first.
- **Linting** uses Oxlint, because ESLint's TypeScript rules do not support TypeScript 7 yet.

## Deploy on Vercel

1. Put this folder in a GitHub repository.
2. In Vercel: Add New, Project, then import it. Leave every setting as it is.
3. Deploy. Each push to `main` then updates the site.
