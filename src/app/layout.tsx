import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@fontsource-variable/caveat";
import "@fontsource/space-mono/latin-700.css";
import "./globals.css";
import { profile } from "@/profile";

export const metadata: Metadata = {
  title: `${profile.name} — ${profile.role}`,
  description: `${profile.name}’s web and game development portfolio. ${profile.intro}`,
};
export const viewport: Viewport = { themeColor: "#f3efff" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
