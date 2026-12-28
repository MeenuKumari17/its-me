"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import gsap from "gsap";
import { profile } from "@/profile";
import { Wordmark } from "./hero";
import { PixelFriend } from "./pixel-friend";
import type { Effect } from "./sound";
import "./footer.css";

type Props = { sound: (effect: Effect) => void };

function Email({ sound }: Props) {
  const [message, setMessage] = useState("");
  const email = useRef<HTMLAnchorElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    let copied = false;
    try {
      await navigator.clipboard.writeText(profile.email);
      copied = true;
    } catch {
      // Leave the address selected if the browser blocks both copy methods.
      if (!email.current) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(email.current);
      selection?.removeAllRanges();
      selection?.addRange(range);
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      if (copied) selection?.removeAllRanges();
    }
    if (copied) sound("copied");
    setMessage(copied ? "Copied!" : "Select the email to copy it");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 2200);
  }
  return (
    <div className="email-line">
      <a ref={email} href={"mailto:" + profile.email}>
        {profile.email}
        <ArrowUpRight aria-hidden="true" />
      </a>
      <button
        className="copy"
        type="button"
        aria-label="Copy email address"
        title="Copy email address"
        onClick={copy}
      >
        {message === "Copied!" ? <Check aria-hidden /> : <Copy aria-hidden />}
      </button>
      <span role="status" className="copy-message">
        {message}
      </span>
    </div>
  );
}

function BackToTop({ sound }: Props) {
  const flight = useRef<gsap.core.Timeline | null>(null);
  useEffect(
    () => () => {
      flight.current?.revert();
    },
    [],
  );

  function launch(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
      return;
    sound("jump");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Let the link handle navigation. Pin only the sprite for the duration
    // of its jump so it can travel up the screen as the page scrolls away.
    flight.current?.revert();
    const link = event.currentTarget;
    const sprite = link.querySelector<HTMLElement>(".jumper")!;
    const { top, left, width } = sprite.getBoundingClientRect();
    const distance = top + width * 1.4;
    const jump = gsap.timeline({
      onComplete() {
        jump.revert();
        flight.current = null;
      },
    });
    flight.current = jump;
    jump
      .set(sprite, { position: "fixed", top, left, width, zIndex: 8 })
      .to(
        link.querySelector(".top-key"),
        { y: 6, duration: 0.1, repeat: 1, yoyo: true },
        0,
      )
      .to(sprite, { scaleY: 0.76, scaleX: 1.13, y: 12, duration: 0.1 }, 0)
      .to(sprite, { scaleY: 1, scaleX: 1, duration: 0.1 }, 0.1)
      .to(sprite, { y: -distance, duration: 0.88, ease: "none" }, 0.1)
      .to(
        sprite,
        { x: -Math.min(left * 0.44, 230), duration: 0.88, ease: "sine.inOut" },
        0.1,
      )
      .to(
        sprite.querySelector("svg"),
        { rotation: -360, duration: 0.66, ease: "power1.inOut" },
        0.15,
      )
      .fromTo(
        sprite.querySelectorAll("i"),
        { y: 0, opacity: 1, scale: 0.4 },
        {
          y: (i) => width * (0.55 + i * 0.16),
          x: (i) => (i % 2 ? -1 : 1) * width * (0.15 + (i % 3) * 0.14),
          scale: 1.2,
          opacity: 0,
          stagger: 0.045,
          duration: 0.32,
          repeat: 1,
          immediateRender: false,
        },
        0.16,
      );
  }

  return (
    <a className="back" href="#home" onClick={launch}>
      <span className="springboard" aria-hidden>
        <span className="jumper">
          <PixelFriend />
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
      </span>
      <span className="top-key">
        Back to top <ArrowUp aria-hidden strokeWidth={2.8} />
      </span>
    </a>
  );
}

export function Contact({ sound }: Props) {
  return (
    <footer className="contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="contact-main">
          <div>
            <h2 id="contact-title">
              <a href={"mailto:" + profile.email}>
                Let’s talk<span>.</span>
              </a>
            </h2>
            <Email sound={sound} />
          </div>
          <BackToTop sound={sound} />
        </div>
        <div className="credits">
          <Wordmark />
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
        </div>
      </div>
    </footer>
  );
}
