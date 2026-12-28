"use client";

import { useEffect, useRef, useState } from "react";
import { ShiftKey } from "./shift-key";
import { useShift } from "./use-shift";
import "./shift.css";
import { ArrowDown, ArrowUpRight, Gamepad2, Menu, X } from "lucide-react";
import gsap from "gsap";
import { profile, roles } from "@/profile";
import { Alien, Burst, Rays, Underline } from "./art";
import type { Effect } from "./sound";

type Interactions = {
  sound: (effect: Effect) => void;
};

const nav = ["Home", "Work", "Games", "About"];
export function Wordmark({ href = "#home" }: { href?: string }) {
  return (
    <a href={href} className="wordmark" aria-label={profile.name + " home"}>
      <Alien />
      {profile.name.split(" ")[0]}
      <span>.</span>
    </a>
  );
}

export function SoundButton({
  enabled,
  toggle,
}: {
  enabled: boolean;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      className="sound"
      aria-label="Sound"
      aria-pressed={enabled}
      onClick={toggle}
    >
      <span aria-hidden="true" className="wave">
        {[6, 14, 22, 11, 17].map((height) => (
          <i key={height} style={{ height }} />
        ))}
      </span>
      <span className="sound-label">Sound {enabled ? "on" : "off"}</span>
    </button>
  );
}

export function Header({
  enabled,
  toggle,
}: {
  enabled: boolean;
  toggle: () => void;
}) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    navigation.current?.querySelector("a")?.focus({ preventScroll: true });
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const outside = (event: MouseEvent) => {
      if (!(event.target as Element).closest("header")) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("click", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("click", outside);
    };
  }, [open]);

  return (
    <header
      className="site-header wrap"
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}
    >
      <Wordmark />
      <nav
        ref={navigation}
        className={open ? "main-nav is-open" : "main-nav"}
        id="main-navigation"
        aria-label="Main"
      >
        {nav.map((name) => (
          <a key={name} href={"#" + name.toLowerCase()}>
            {name}
            <Underline />
          </a>
        ))}
        <a className="mobile-contact" href="#contact">
          Contact
          <Underline />
        </a>
      </nav>
      <div className="header-tools">
        <SoundButton enabled={enabled} toggle={toggle} />
        <a className="talk" href="#contact">
          Let’s talk <ArrowUpRight aria-hidden size={19} strokeWidth={2.4} />
        </a>
        <button
          ref={menuButton}
          type="button"
          className="menu-button"
          aria-controls="main-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

export function Hero({ sound }: Interactions) {
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap
          .timeline()
          .from(".intro-item", {
            y: 22,
            opacity: 0,
            duration: 0.58,
            stagger: 0.062,
            ease: "power3.out",
          })
          .from(
            ".role-switch",
            { y: 31, opacity: 0, duration: 0.6, ease: "power3.out" },
            0.08,
          )
          .from(
            ".rays, .doodle",
            {
              scale: 0,
              rotation: -16,
              duration: 0.48,
              stagger: 0.075,
              ease: "back.out(2.3)",
            },
            0.21,
          )
          .from(
            ".key-hint",
            { opacity: 0, y: 10, duration: 0.36, ease: "power2.out" },
            0.53,
          );
      },
      hero,
    );
    return () => mm.revert();
  }, []);
  const { index, shift } = useShift(hero, sound);
  const { role, intro } = roles[index];
  const [first, ...rest] = role.split(" ");
  return (
    <section className="hero wrap" ref={hero} aria-labelledby="hero-title">
      <div className="intro">
        <p className="greeting intro-item">
          <Rays />
          Hi, I’m {profile.name}
        </p>
        <h1 id="hero-title" aria-label={role} className="intro-item">
          <button
            type="button"
            onClick={shift}
            className="role-title"
            aria-label={role + ". Switch roles"}
          >
            <span className="title-line">{first}</span>{" "}
            <span className="title-line">
              {rest.join(" ")}
              <span className="period">.</span>
            </span>
          </button>
        </h1>
        <span className="sr-only" role="status" aria-atomic="true">
          {role}
        </span>
        <p className="intro-copy intro-item">{intro}</p>
        <div className="hero-actions intro-item">
          <a className="pill primary" href="#work">
            View my work <ArrowDown aria-hidden size={21} strokeWidth={2.5} />
          </a>
          <a className="pill" href="#games">
            <Gamepad2 aria-hidden size={25} strokeWidth={2.2} />
            Play a game
          </a>
        </div>
      </div>
      <ShiftKey index={index} onShift={shift} />
    </section>
  );
}

const specialties = [
  "Web Development",
  "Game Development",
  "Creative Coding",
  "UI Animation",
  "Interactive Design",
];

export function Ticker() {
  const ticker = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const container = ticker.current!;
        const loop = gsap.to(".ticker-track", {
          duration: 38,
          xPercent: -50,
          repeat: -1,
          ease: "none",
        });
        const pause = () => loop.pause();
        const resume = () => loop.resume();
        container.addEventListener("mouseenter", pause);
        container.addEventListener("mouseleave", resume);
        return () => {
          container.removeEventListener("mouseenter", pause);
          container.removeEventListener("mouseleave", resume);
        };
      },
      ticker,
    );
    return () => mm.revert();
  }, []);
  return (
    <div className="ticker" ref={ticker}>
      <div className="ticker-track">
        {[0, 1].map((i) => (
          <ul key={i} aria-hidden={i === 1}>
            {specialties.map((item) => (
              <li key={item}>
                <Burst />
                {item}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
