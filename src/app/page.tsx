"use client";
import { useEffect } from "react";
import { Header, Hero, Ticker } from "./hero";
import { Work, Games, About } from "./sections";
import { Contact } from "./footer";
import { useArcade } from "./use-arcade";

export default function Home() {
  const { enabled, toggle, sound, play, dialog } = useArcade();
  // ScrollTrigger can interrupt the browser's initial smooth scroll to a fragment.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const section = document.getElementById(hash.slice(1));
    if (!section) return;
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === hash)
        section.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div id="home">
      <Header enabled={enabled} toggle={toggle} />
      <main>
        <Hero sound={sound} />
        <Ticker />
        <Work />
        <Games play={play} />
        <About sound={sound} />
      </main>
      <Contact sound={sound} />
      {dialog}
    </div>
  );
}
