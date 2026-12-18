import { Caveat, Inter } from "next/font/google";
import localFont from "next/font/local";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

/** Handwritten notes beside doodles. */
const caveat = Caveat({
  subsets: ["latin"],
  weight: "700",
  display: "swap",
  preload: false,
  variable: "--font-caveat",
});

/** Article text only. Licence: lib/fonts/CHARTER-LICENSE.txt */
const charter = localFont({
  src: [
    { path: "./fonts/charter_regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/charter_italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/charter_bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/charter_bold_italic.woff2", weight: "700", style: "italic" },
  ],
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
  variable: "--font-charter",
});

export const fontVariables = [inter.variable, caveat.variable, charter.variable].join(" ");
