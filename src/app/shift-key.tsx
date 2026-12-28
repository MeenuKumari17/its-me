import Image from "next/image";
import { roles } from "@/profile";
import { Rays, Sparkle } from "./art";

// All layers share a 600 × 600 stage. Only the cap moves when the key is pressed.
function Key({ index }: { index: number }) {
  return (
    <svg
      className="keyboard"
      viewBox="0 0 600 600"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="socket">
          <stop stopColor="#6030aa" />
          <stop offset=".026" stopColor="#a276ea" />
          <stop offset=".08" stopColor="#7141bd" />
          <stop offset=".25" stopColor="#532597" />
          <stop offset=".9" stopColor="#431e8e" />
          <stop offset=".97" stopColor="#8158cf" />
          <stop offset="1" stopColor="#36187b" />
        </linearGradient>
        <linearGradient id="lip" x1=".28" y1="0" x2=".64" y2="1">
          <stop stopColor="#fffaff" />
          <stop offset=".57" stopColor="#d3bcff" />
          <stop offset="1" stopColor="#ab85fc" />
        </linearGradient>
        <linearGradient id="lemon" x1=".1" y1="0" x2=".4" y2="1">
          <stop stopColor="#fffad2" />
          <stop offset=".21" stopColor="#fff587" />
          <stop offset=".76" stopColor="#ffdf2c" />
          <stop offset="1" stopColor="#ffea7b" />
        </linearGradient>
        <linearGradient id="honey">
          <stop stopColor="#e48005" />
          <stop offset=".018" stopColor="#ffbc21" />
          <stop offset=".052" stopColor="#ffeb99" />
          <stop offset=".089" stopColor="#ffce32" />
          <stop offset=".26" stopColor="#ffc221" />
          <stop offset=".76" stopColor="#ffb410" />
          <stop offset=".9" stopColor="#ffb913" />
          <stop offset=".954" stopColor="#ffd857" />
          <stop offset="1" stopColor="#db6203" />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffe22c" stopOpacity=".1" />
          <stop offset=".36" stopColor="#ffdf24" stopOpacity=".5" />
          <stop offset=".88" stopColor="#e86500" stopOpacity=".12" />
          <stop offset="1" stopColor="#bd4400" stopOpacity=".8" />
        </linearGradient>
        <radialGradient id="shoe-shade">
          <stop stopColor="#773012" stopOpacity=".84" />
          <stop offset="1" stopColor="#a23600" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="key-light" cy=".42" cx=".45" r=".61">
          <stop stopColor="#ffffed" />
          <stop offset=".6" stopColor="#ffed68" />
          <stop offset="1" stopColor="#ffae00" />
        </radialGradient>
        <path
          id="cap-front"
          d="M109 413Q107 427 104 465C102 488 115 501 140 501H460C485 501 498 488 496 465L491 413Z"
        />
        <g id="legend">
          <path
            d="M203 468L223 448 243 468H232V483H214V468Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <text
            x="256"
            y="484"
            fill="currentColor"
            style={{
              font: "800 57px var(--heading)",
              letterSpacing: "-.035em",
            }}
          >
            Shift
          </text>
        </g>
      </defs>
      <path
        fill="url(#socket)"
        stroke="#44207e"
        strokeWidth="2"
        d="M84 484V511Q84 544 118 544H482Q516 544 516 511V484Z"
      />
      <rect
        x="84"
        y="444"
        width="432"
        height="74"
        rx="31"
        fill="url(#lip)"
        stroke="#e4d9ff"
        strokeWidth="2"
      />
      <rect
        x="95"
        y="449"
        width="410"
        height="62"
        rx="24"
        fill="#34136f"
        stroke="#9b76db"
        strokeWidth="3"
      />
      {roles.map(({ role }, i) => (
        <g
          key={role}
          transform={`translate(${300 + (i - (roles.length - 1) / 2) * 22} 531)`}
        >
          <circle r="6.3" fill="#241052" stroke="#9b6aee" strokeWidth="1.5" />
          {i === index && (
            <circle r="5.9" fill="url(#key-light)" className="lit" />
          )}
        </g>
      ))}
      <g className="keycap">
        <use href="#cap-front" fill="url(#honey)" />
        <use href="#cap-front" fill="url(#gold)" />
        <path
          fill="url(#lemon)"
          stroke="#ffeda7"
          strokeWidth="2"
          d="M130 383Q139 369 163 369H437Q461 369 470 383L488 408C499 426 481 435 456 435H144C119 435 101 426 112 408Z"
        />
        <path
          d="M116 410L132 388Q140 374 161 374H268M112 421Q115 430 143 431H199"
          fill="none"
          stroke="#fffce4"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g className="footprints" fill="url(#shoe-shade)">
          <ellipse cx="299" cy="410" rx="187" ry="28" opacity=".55" />
          <ellipse cx="245" cy="421" rx="72" ry="12" />
          <ellipse cx="354" cy="421" rx="72" ry="12" />
        </g>
        <use href="#legend" color="#ffe784" y="2.5" />
        <use href="#legend" color="#331852" />
      </g>
    </svg>
  );
}

const arrowPath =
  "M4 77Q34 75 43 57C56 29 26 33 35 46C52 70 87 37 80 7M65 21L80 5L92 25";

export function ShiftKey({
  index,
  onShift,
}: {
  index: number;
  onShift: () => void;
}) {
  return (
    <button
      className="role-switch"
      type="button"
      onClick={onShift}
      aria-label="Switch roles"
      aria-controls="hero-title"
      aria-keyshortcuts="Shift"
      data-role={index}
    >
      <span className="stage" aria-hidden="true">
        <span className="key-shadow" />
        <span className="toy">
          <Key index={index} />
          <span className="mascot">
            <Image
              src="/roles.png"
              alt=""
              width={1254}
              height={1254}
              sizes="(max-width: 760px) min(126vw, 640px), (max-width: 1670px) 58vw, 970px"
              loading="eager"
              fetchPriority="high"
              draggable={false}
            />
          </span>
        </span>
        <Rays className="doodle accents" />
        <Sparkle className="doodle gleam" />
        <Sparkle className="doodle gleam small" />
        <span className="key-hint">
          <span className="click-label">Click to switch!</span>
          <span className="tap-label">Tap to switch!</span>
          <svg
            viewBox="0 0 96 81"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={arrowPath} stroke="white" strokeWidth="6.5" />
            <path d={arrowPath} stroke="currentColor" strokeWidth="3.6" />
          </svg>
        </span>
        <span className="pop">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
      </span>
    </button>
  );
}
