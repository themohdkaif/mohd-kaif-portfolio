import type { Metadata, Viewport } from "next";
import { site } from "@/content/site";
import { fontVars } from "./fonts";
import "./globals.css";
import "./finish.css";
import "./folder.css";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { title: site.title, description: site.description, type: "website", url: "/", siteName: site.name },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export const viewport: Viewport = { themeColor: "#17132F" };

/* Marks the page as "will animate" before first paint, so nothing flashes.
   If the scripts never arrive, the mark is taken off and the finished page shows. */
const early = `(function(d,w){
var n=performance.getEntriesByType("navigation")[0];
if(n&&n.type==="reload"){history.scrollRestoration="manual";if(location.hash)history.replaceState(history.state,"",location.pathname+location.search);
var top=function(){w.scrollTo({top:0,behavior:"instant"})};top();w.addEventListener("load",top,{once:true})}
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("anim");if(!location.hash)d.classList.add("intro-on");
w.__still=setTimeout(function(){d.classList.remove("anim","intro-on")},4000)}
})(document.documentElement,window)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: early }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
