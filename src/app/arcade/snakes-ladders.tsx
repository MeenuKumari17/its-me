import { useEffect, useEffectEvent, useRef, useState } from "react";
import gsap from "gsap";
import { RotateCcw } from "lucide-react";
import { BoardControls } from "./board";
import type { Sound } from "./shared";

const finish = 36;
const ladders = [
  [2, 13],
  [8, 18],
  [14, 27],
  [24, 35],
  [19, 31],
];
const snakes = [
  {
    head: 7,
    tail: 5,
    color: "#61cd43",
    path: "M550 450 C480 448 547 551 450 550",
  },
  {
    head: 16,
    tail: 3,
    color: "#ff814c",
    path: "M350 350 C380 438 259 386 304 472 S265 510 250 550",
  },
  {
    head: 26,
    tail: 12,
    color: "#ab79fa",
    path: "M150 150 C172 211 62 182 106 273 S69 391 50 450",
  },
  {
    head: 33,
    tail: 20,
    color: "#67ce39",
    path: "M350 50 C424 59 314 141 398 149 S408 227 450 250",
  },
];
const players = ["#ff4b72", "#368bff"];
function center(tile: number) {
  const row = Math.floor((tile - 1) / 6);
  const col = (tile - 1) % 6;
  return { x: 50 + 100 * (row % 2 ? 5 - col : col), y: 550 - 100 * row };
}
function position(tile: number, player: number) {
  const { x, y } = center(tile);
  return { x: x + (player ? 20 : -15), y: y + 13 };
}

function Ladder({ start, end }: { start: number; end: number }) {
  const a = center(start),
    b = center(end);
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const angle = (Math.atan2(b.x - a.x, a.y - b.y) * 180) / Math.PI;
  const steps = Math.floor(length / 30);
  const rails = `M-18 5v-${length + 10} M18 5v-${length + 10}`;
  const rungs = Array.from(
    { length: steps },
    (_, i) => `M-18 ${(-length * (i + 0.5)) / steps}h36`,
  ).join(" ");
  return (
    <g
      transform={`translate(${a.x} ${a.y}) rotate(${angle})`}
      strokeLinecap="round"
      fill="none"
    >
      <path d={rails + rungs} stroke="#593729" strokeWidth="14" />
      <path d={rungs} stroke="#ffa846" strokeWidth="6" />
      <path d={rails} stroke="#ffc445" strokeWidth="7" />
      <path
        d={rails}
        stroke="#fff2a6"
        strokeWidth="2"
        transform="translate(-2 0)"
      />
    </g>
  );
}

function Head({ color }: { color: string }) {
  return (
    <g stroke="#261b37" strokeWidth="4" strokeLinejoin="round">
      <path d="M-26 -3Q-30 32 0 30Q30 32 26 -3Z" fill="#ffcc69" />
      <path
        className="mouth"
        d="M-23 -2Q-26 27 0 26Q26 27 23 -2Z"
        fill="#932846"
        stroke="none"
      />
      <path d="M-13 21Q0 12 13 21L3 25H-3Z" fill="#fe6983" stroke="none" />
      <g className="jaws">
        <path
          d="M-21 9L-16 24L-10 9 M21 9L16 24L10 9"
          fill="white"
          strokeWidth="2.8"
        />
        <path
          fill={color}
          d="M-28 -3Q-24 -30 0 -30Q24 -30 28 -3C38 18 8 13 0 13S-38 18 -28 -3Z"
        />
        {[-1, 1].map((sign) => (
          <g key={sign}>
            <ellipse
              cx={sign * 14}
              cy="-16"
              rx="10"
              ry="12"
              fill="white"
              strokeWidth="3"
            />
            <ellipse
              cx={sign * 12}
              cy="-14"
              rx="4.8"
              ry="7"
              stroke="none"
              fill="#231633"
            />
            <circle
              cx={sign * 12 - 1}
              cy="-17"
              r="2"
              fill="white"
              stroke="none"
            />
            <circle cx={sign * 5} cy="3" r="2.5" fill="#28193c" stroke="none" />
          </g>
        ))}
      </g>
    </g>
  );
}

function Track() {
  return (
    <>
      {Array.from({ length: finish }, (_, i) => {
        const { x, y } = center(i + 1);
        const color =
          i === 35
            ? "#ffce43"
            : i === 0
              ? "#b8e3fe"
              : i % 2
                ? "#f9ffdc"
                : "#baefc9";
        return (
          <g key={i}>
            <rect
              x={x - 50}
              y={y - 50}
              width="100"
              height="100"
              fill={color}
              stroke="#488e7c"
              strokeWidth="1.5"
            />
            {i === 35 && (
              <path
                d="M44 23v58m1-56h43L73 41l15 15H45Z"
                fill="#ff5e73"
                stroke="#261b37"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        );
      })}
      {ladders.map(([start, end]) => (
        <Ladder key={start} start={start} end={end} />
      ))}
      {snakes.map(({ head, color, path }) => {
        const { x, y } = center(head);
        return (
          <g key={head} strokeLinecap="round" fill="none">
            <path
              d={path}
              data-trail={head}
              stroke="#261b37"
              strokeWidth="28"
            />
            <path d={path} stroke={color} strokeWidth="19" />
            <path
              d={path}
              stroke="#fffcad"
              strokeDasharray="3 20"
              strokeWidth="8"
            />
            <g transform={`translate(${x + 11} ${y + 11})`}>
              <Head color={color} />
            </g>
          </g>
        );
      })}
      {Array.from({ length: finish }, (_, i) => {
        const { x, y } = center(i + 1);
        return (
          <text
            key={i}
            x={x - 44}
            y={y - 22}
            fontFamily="var(--heading)"
            fontWeight="800"
            fontSize="29"
            stroke="#ffffec"
            strokeWidth="5"
            paintOrder="stroke"
            fill="#201936"
          >
            {i + 1}
          </text>
        );
      })}
    </>
  );
}

function Die({ value }: { value: number }) {
  const pips = [
    [4],
    [0, 8],
    [0, 4, 8],
    [0, 2, 6, 8],
    [0, 2, 4, 6, 8],
    [0, 2, 3, 5, 6, 8],
  ][value - 1];
  return (
    <svg
      className="die"
      viewBox="0 0 30 30"
      aria-label={"Rolled " + value}
      role="img"
    >
      <rect
        width="28"
        height="28"
        x="1"
        y="1"
        fill="white"
        rx="6"
        stroke="#231937"
        strokeWidth="2"
      />
      {pips.map((i) => (
        <circle
          key={i}
          cx={8 + (i % 3) * 7}
          cy={8 + Math.floor(i / 3) * 7}
          r="2.4"
          fill="#201936"
        />
      ))}
    </svg>
  );
}

const rollDie = () => 1 + Math.floor(Math.random() * 6);
const initial = { tiles: [1, 1], turn: 0 };
export function SnakesLadders({ sound }: { sound: Sound }) {
  const board = useRef<SVGSVGElement>(null);
  const [solo, setSolo] = useState(true);
  const [round, setRound] = useState(0);
  const [{ tiles, turn }, setGame] = useState(initial);
  const [roll, setRoll] = useState<number | null>(null);
  const [lastDie, setLastDie] = useState(5);
  const [event, setEvent] = useState("");
  const done = tiles[turn] === finish;
  const cpu = solo && turn === 1;
  const waiting = !done && (cpu || !!roll);
  const name = (i: number) => (solo ? (i ? "Computer" : "You") : "P" + (i + 1));
  const player = name(turn);
  const label = done
    ? solo && !turn
      ? "You win!"
      : player + " wins!"
    : event ||
      (roll
        ? player + (solo && !turn ? " roll " : " rolls ") + roll
        : solo && !turn
          ? "Your turn"
          : player + "’s turn");
  const tone = useEffectEvent(sound);

  useEffect(() => {
    if (done || roll || !cpu) return;
    const timer = window.setTimeout(() => setRoll(rollDie()), 780);
    return () => window.clearTimeout(timer);
  }, [done, cpu, roll]);

  useEffect(() => {
    if (!roll) return;
    const svg = board.current!;
    const pawn = svg.querySelector<SVGGElement>(`[data-pawn="${turn}"]`)!;
    const from = tiles[turn],
      land = Math.min(finish, from + roll);
    const ladder = ladders.find(([start]) => start === land);
    const snake = snakes.find((s) => s.head === land);
    const to = snake?.tail ?? ladder?.[1] ?? land;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pos = { ...position(from, turn), size: 1 };
    const paint = () =>
      pawn.setAttribute(
        "transform",
        `translate(${pos.x} ${pos.y}) scale(${pos.size})`,
      );
    const tl = gsap.timeline({
      onComplete: () => {
        if (to === finish) tone(cpu ? "lose" : "win");
        setGame({
          tiles: tiles.with(turn, to),
          turn: to === finish ? turn : 1 - turn,
        });
        setLastDie(roll);
        setRoll(null);
        setEvent("");
      },
    });
    tl.call(() => tone("flip"));
    if (reduced) {
      // Retain the result and audio cue without moving or flashing the board.
      tl.call(
        () => {
          if (snake || ladder) {
            setEvent(`${snake ? "Snake bite!" : "Climb!"} ${land} → ${to}`);
            tone(snake ? "chomp" : "point");
          }
        },
        [],
        0.15,
      ).to({}, { duration: snake || ladder ? 0.74 : 0.16 });
      return () => {
        tl.kill();
      };
    }
    // Hop one square at a time before resolving the tile.
    for (let tile = from + 1; tile <= land; tile++) {
      const a = position(tile - 1, turn),
        b = position(tile, turn);
      tl.to(
        pos,
        {
          x: (a.x + b.x) / 2,
          y: (a.y + b.y) / 2 - 25,
          size: 1.1,
          duration: 0.091,
          ease: "sine.out",
          onUpdate: paint,
        },
        tile === from + 1 ? 0.27 : ">",
      ).to(pos, {
        ...b,
        size: 1,
        duration: 0.082,
        ease: "sine.in",
        onUpdate: paint,
      });
    }
    if (ladder) {
      tl.call(() => {
        setEvent(`Climb! ${land} → ${to}`);
        tone("point");
      }).to(pos, {
        ...position(to, turn),
        duration: 0.67,
        ease: "power1.inOut",
        onUpdate: paint,
      });
    } else if (snake) {
      const path = svg.querySelector<SVGPathElement>(`[data-trail="${land}"]`)!;
      const distance = path.getTotalLength(),
        progress = { t: 0 };
      const attack = svg.querySelector<SVGGElement>("[data-attack]")!;
      const jaws = attack.querySelector(".jaws")!;
      const mouth = attack.querySelector(".mouth")!;
      const burst = attack.querySelector(".chomp")!;
      const p = center(land);
      const pose = { scale: 0, x: 0, y: 0, jaw: 0 };
      const drawHead = () => {
        attack.setAttribute(
          "transform",
          `translate(${p.x + pose.x} ${p.y + pose.y}) scale(${pose.scale})`,
        );
        mouth.setAttribute(
          "d",
          `M-23 ${pose.jaw} L-23 0 Q-26 27 0 26 Q26 27 23 0 L23 ${pose.jaw}Z`,
        );
        jaws.setAttribute("transform", `translate(0 ${pose.jaw})`);
      };
      tl.call(() => setEvent(`Snake bite! ${land} → ${to}`))
        .set(burst, { opacity: 0 })
        .to(pose, {
          scale: 2.45,
          x: land === 7 ? -47 : 4,
          y: land === 33 ? 131 : land === 26 ? 33 : -16,
          jaw: -32,
          duration: 0.34,
          ease: "back.out(1.4)",
          onUpdate: drawHead,
        })
        .to(
          pose,
          {
            jaw: 0,
            x: land === 7 ? -32 : 0,
            y: land === 33 ? 36 : 13,
            scale: 2.05,
            duration: 0.11,
            ease: "power4.in",
            onUpdate: drawHead,
          },
          "+=.2",
        )
        .call(() => tone("chomp"))
        .set(burst, { opacity: 1 })
        .to(pos, { size: 0.12, duration: 0.1, onUpdate: paint }, "<")
        .to(pose, { scale: 2.34, duration: 0.09, onUpdate: drawHead }, "<")
        .to(pose, { scale: 0, duration: 0.18, onUpdate: drawHead }, "+=.51")
        .to(progress, {
          t: 1,
          duration: 0.81,
          ease: "power1.inOut",
          onUpdate: () => {
            const t = progress.t,
              point = path.getPointAtLength(distance * t);
            pos.x = point.x + (turn ? 20 : -15) * t;
            pos.y = point.y + 13 * t;
            pos.size = Math.min(1, 0.58 + 2 * t);
            paint();
          },
        });
    }
    tl.to({}, { duration: snake || ladder ? 0.32 : 0.12 });

    return () => {
      tl.kill();
    };
  }, [roll, tiles, turn, cpu]);

  function reset(mode: boolean) {
    setRound((n) => n + 1);
    setSolo(mode);
    setGame(initial);
    setEvent("");
    setRoll(null);
    setLastDie(5);
    sound("open");
  }
  const snake = snakes.find((s) => s.head === tiles[turn] + (roll ?? 0));
  return (
    <>
      <BoardControls solo={solo} reset={reset} />
      <div className="board-scene">
        <svg
          ref={board}
          key={round}
          className="board-square track"
          viewBox="0 0 600 600"
          role="img"
          aria-label={`Snakes and ladders. ${name(0)} on ${tiles[0]}, ${name(1)} on ${tiles[1]}.`}
        >
          <Track />
          {tiles.map((tile, i) => {
            const p = position(tile, i);
            return (
              <g data-pawn={i} key={i} transform={`translate(${p.x} ${p.y})`}>
                <circle cy="4" r="21" fill="#251530" />
                <circle
                  r="21"
                  fill={players[i]}
                  stroke="#241738"
                  strokeWidth="5"
                />
                <circle r="15" stroke="#fff9cf" fill="none" strokeWidth="3" />
                <text
                  fontWeight="900"
                  fontSize="23"
                  textAnchor="middle"
                  fill="white"
                  y="8"
                >
                  {i + 1}
                </text>
              </g>
            );
          })}
          {snake && roll && (
            <g data-attack="" transform="scale(0)">
              <Head color={snake.color} />
              <g
                className="chomp"
                opacity="0"
                transform={`translate(${snake.head === 7 ? -29 : 0} ${snake.head === 33 ? 43 : -42}) rotate(-9)`}
              >
                <path
                  d="M-54 -7L-38 -7L-43 -19L-17 -12L-9 -22L4 -12L22 -20L23 -10L48 -15L44 -5L56 4L40 7L44 18L14 12L6 23L-6 14L-25 19L-24 11L-50 14L-41 3Z"
                  stroke="#241738"
                  strokeWidth="3"
                  fill="#ffde36"
                />
                <text
                  y="6"
                  fill="#321536"
                  fontSize="17"
                  letterSpacing="-.7"
                  fontWeight="900"
                  textAnchor="middle"
                >
                  CHOMP!
                </text>
              </g>
            </g>
          )}
        </svg>
        <div className="board-panel">
          <div className="players">
            {tiles.map((tile, i) => (
              <div className={i === turn ? "active" : ""} key={i}>
                <i aria-hidden style={{ background: players[i] }}>
                  {i + 1}
                </i>{" "}
                {solo && i ? "CPU" : name(i)}
                <b aria-label={`Square ${tile}`}>#{tile}</b>
              </div>
            ))}
          </div>
          <strong className="board-status" role="status">
            {label}
          </strong>
          <p id="game-help">
            Reach or pass 36 to win. Ladders lift you up. Snakes bite and slide
            you down!
          </p>
          <button
            data-initial
            type="button"
            className="pill primary"
            aria-disabled={waiting}
            onClick={() => {
              if (done) reset(solo);
              else if (!waiting) setRoll(rollDie());
            }}
          >
            {done ? (
              <>
                <RotateCcw aria-hidden size={18} /> Play again
              </>
            ) : (
              <>
                <Die value={roll ?? lastDie} />
                {waiting ? (roll ? "Moving…" : "Thinking…") : "Roll dice"}
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
