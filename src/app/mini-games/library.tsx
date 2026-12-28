"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SoundButton, Wordmark } from "../hero";
import { Games } from "../sections";
import { useArcade } from "../use-arcade";

export function Library() {
  const { enabled, toggle, play, dialog } = useArcade();
  return (
    <div className="library">
      <header className="site-header wrap">
        <Wordmark href="/#home" />
        <div className="header-tools">
          <SoundButton enabled={enabled} toggle={toggle} />
          <Link className="talk" href="/#games">
            <ArrowLeft size={18} aria-hidden /> Back to portfolio
          </Link>
        </div>
      </header>
      <main>
        <Games full play={play} />
      </main>
      {dialog}
    </div>
  );
}
