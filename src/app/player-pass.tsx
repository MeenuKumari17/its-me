import Image from "next/image";
import gsap from "gsap";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowLeftRight, Atom, Zap } from "lucide-react";
import { profile } from "@/profile";
import { Alien, Sparkle } from "./art";
import type { Effect } from "./sound";

function Hearts() {
  return (
    <span className="pass-hearts">
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 13 12" shapeRendering="crispEdges">
          <path
            d="M2 1h3v1h1v1h1V2h1V1h3v1h1v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H5v-1H4v-1H3V9H2V8H1V7H0V3h1V2h1Z"
            fill="var(--ink)"
          />
          <path
            d="M2 2h3v1h1v1h1V3h1V2h3v1h1v4h-1v1h-1v1H9v1H8v1H5v-1H4V9H3V8H2V7H1V3h1Z"
            fill="#ff6091"
          />
          <path d="M2 3h2v1H3v1H2Z" fill="white" />
        </svg>
      ))}
    </span>
  );
}

function PassBottom() {
  return (
    <span className="pass-bottom" aria-hidden="true">
      <Alien />
      <span className="barcode" />
      <ArrowLeftRight strokeWidth={2.7} />
    </span>
  );
}

function PassFront() {
  return (
    <span className="pass-face pass-front">
      <span className="pass-top">
        <span>Player 01</span>
        <Hearts />
      </span>
      <span className="pass-portrait">
        <Sparkle className="pass-glint" />
        <Sparkle className="pass-glint" />
        <Image
          src="/player.png"
          alt=""
          width={1254}
          height={1254}
          sizes="(max-width: 760px) 350px, (max-width: 1680px) 29vw, 478px"
          draggable={false}
        />
      </span>
      <span className="pass-name">{profile.name}</span>
      <span className="pass-role">{profile.role}</span>
      <PassBottom />
    </span>
  );
}

function Toolkit() {
  return (
    <span className="pass-face pass-back">
      <span className="pass-top">
        <span>Inventory</span>
        <Hearts />
      </span>
      <span className="toolkit-heading">My toolkit</span>
      <span className="toolkit-grid">
        <span>
          <b className="next-token">N</b>Next.js
        </span>
        <span>
          <Atom className="react-token" />
          React
        </span>
        <span>
          <b className="ts-token">TS</b>TypeScript
        </span>
        <span>
          <Zap className="gsap-token" fill="currentColor" />
          GSAP
        </span>
      </span>
      <PassBottom />
    </span>
  );
}

type Grab = {
  id: number;
  x: number;
  angle: number;
  radius: number;
  moved: boolean;
};

export function PlayerPass({ sound }: { sound: (effect: Effect) => void }) {
  const [flipped, setFlipped] = useState(false);
  const rig = useRef<HTMLDivElement>(null);
  const grabbed = useRef<Grab | null>(null);
  const afterDrag = useRef(false);

  useEffect(() => {
    const target = rig.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          if (!grabbed.current)
            gsap.fromTo(
              target,
              { rotation: -14 },
              {
                rotation: 0,
                duration: 2.3,
                ease: "elastic.out(1,.43)",
                overwrite: true,
              },
            );
        },
        { threshold: 0.28 },
      );
      observer.observe(target);
      return () => {
        observer.disconnect();
        gsap.killTweensOf(target);
        gsap.set(target, { clearProps: "transform" });
      };
    });
    return () => {
      mm.revert();
      gsap.killTweensOf(target);
    };
  }, []);

  function grab(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    const target = rig.current!;
    afterDrag.current = false;
    gsap.killTweensOf(target);
    const bounds = e.currentTarget.getBoundingClientRect();
    grabbed.current = {
      id: e.pointerId,
      x: e.clientX,
      angle: Number(gsap.getProperty(target, "rotation")),
      radius: Math.max(
        bounds.height * 0.53,
        e.clientY - bounds.top + bounds.height * 0.24,
      ),
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function drag(e: PointerEvent<HTMLButtonElement>) {
    const g = grabbed.current;
    if (!g || g.id !== e.pointerId) return;
    const distance = e.clientX - g.x;
    if (!g.moved && Math.abs(distance) < 5) return;
    g.moved = true;
    const angle = g.angle - (Math.atan2(distance, g.radius) * 180) / Math.PI;
    gsap.set(rig.current, { rotation: gsap.utils.clamp(-26, 26, angle) });
  }
  function release(e: PointerEvent<HTMLButtonElement>) {
    const g = grabbed.current;
    if (!g || g.id !== e.pointerId) return;
    afterDrag.current = g.moved;
    grabbed.current = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.set(rig.current, { rotation: 0 });
    else
      gsap.to(rig.current, {
        rotation: 0,
        duration: 1.95,
        ease: "elastic.out(1,.42)",
        overwrite: true,
      });
  }
  function flip() {
    setFlipped((value) => !value);
    sound("flip");
  }

  return (
    <div className="pass-stage">
      <div className="pass-pivot" ref={rig}>
        <span className="pass-strap" aria-hidden="true" />
        <button
          type="button"
          id="player-pass"
          title="Drag to swing or click to flip"
          className="player-pass"
          aria-label={
            flipped
              ? "Flip back to player profile"
              : "Flip player pass to see my toolkit"
          }
          data-flipped={flipped}
          onPointerDown={grab}
          onPointerMove={drag}
          onLostPointerCapture={release}
          onClick={(event) => {
            if (event.detail === 0 || !afterDrag.current) flip();
          }}
        >
          <span className="pass-rotate" aria-hidden="true">
            <PassFront />
            <Toolkit />
          </span>
        </button>
        <span className="pass-hardware" aria-hidden="true">
          <span />
        </span>
      </div>
      <button
        className="pass-hint"
        type="button"
        onClick={flip}
        aria-controls="player-pass"
      >
        {flipped ? "Flip back!" : "Flip me!"}
        <svg
          viewBox="0 0 109 76"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path
            className="hint-up"
            d="M4 66C33 66 59 60 61 39C63 18 37 22 48 40C62 60 100 36 101 5M83 18L101 4L106 24"
          />
          <path
            className="hint-down"
            d="M5 6Q51 9 49 37C48 64 19 53 32 40Q52 22 87 68L69 65M87 68L88 49"
          />
        </svg>
      </button>
      <span role="status" className="sr-only">
        {flipped
          ? "My toolkit for this portfolio includes Next.js, React, TypeScript and GSAP."
          : profile.name + ", " + profile.role}
      </span>
    </div>
  );
}
