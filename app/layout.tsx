import { BRAND_NAME, TAGLINE } from "@/lib/brand";
import type { Metadata } from "next";
import "./globals.css";
import "./problems.css";
import "./studio.css";
import "./working.css";
import "./entry.css";
import "./coding.css";
import "./appearance.css";
import "./workbench.css";
import "./experiment.css";
import { AppShell } from "@/components/app-shell";
export const metadata: Metadata = { title:{default:BRAND_NAME+" — "+TAGLINE.join(" "),template:"%s · "+BRAND_NAME}, description:"Learn algorithmic reasoning with visual traces, four programming languages, prediction, counterexamples, experiments and independent mastery." };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en" data-design="iris" className="dark" suppressHydrationWarning><body><AppShell>{children}</AppShell></body></html>;
}
