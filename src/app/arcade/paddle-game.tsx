import { useEffect, useRef, useState } from "react";

import {
  RoundControls,
  RoundMessage,
  useBest,
  useRound,
  type Sound,
} from "./shared";

type Playfield = { target: number; score: number; lives: number };

export function PaddleGame<T extends Playfield>({
  sound,
  game,
  init,
  step,
  draw,
  label,
  help,
}: {
  sound: Sound;
  game: "star-scoop" | "brick-burst";
  init: (preview?: boolean) => T;
  step: (world: T, dt: number, direction: number, sound: Sound) => boolean;
  draw: (ctx: CanvasRenderingContext2D, world: T) => void;
  label: string;
  help: string;
}) {
  const [best, record] = useBest(game);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [preview] = useState(() => init(true));
  const world = useRef(preview);
  const held = useRef(new Set<string>());

  useEffect(() => {
    const ctx = canvas.current!.getContext("2d");
    if (ctx) draw(ctx, world.current);
  }, [draw]);

  const round = useRound(
    () => {
      world.current = init();
      setLives(3);
      setScore(0);
    },
    (dt) => {
      const field = world.current;
      const input = held.current;
      const direction =
        Number(input.has("ArrowRight") || input.has("KeyD")) -
        Number(input.has("ArrowLeft") || input.has("KeyA"));
      const alive = step(field, dt, direction, sound);
      if (score !== field.score) {
        setScore(field.score);
        record(field.score);
      }
      if (lives !== field.lives) setLives(field.lives);
      const ctx = canvas.current?.getContext("2d");
      if (ctx) draw(ctx, field);
      return alive;
    },
    sound,
  );

  useEffect(() => {
    if (round.status !== "running") return;
    const input = held.current;
    function press(e: KeyboardEvent) {
      if (
        !["ArrowLeft", "ArrowRight", "KeyA", "KeyD"].includes(e.code) ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      e.preventDefault();
      input.add(e.code);
    }
    const release = (e: KeyboardEvent) => input.delete(e.code);
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    return () => {
      input.clear();
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
    };
  }, [round.status]);

  function steer(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!e.isPrimary || round.status !== "running") return;
    const box = e.currentTarget.getBoundingClientRect();
    world.current.target =
      (e.currentTarget.width * (e.clientX - box.left)) / box.width;
  }
  return (
    <>
      <div className="game-hud">
        <div>
          Score <b>{score}</b>
        </div>
        <b className="ship-lives" aria-label={lives + " lives left"}>
          {"♥".repeat(lives)}
          {"♡".repeat(3 - lives)}
        </b>
        <div>
          Best <b>{best}</b>
        </div>
      </div>
      <div className="game-view star-view">
        <canvas
          ref={canvas}
          width={320}
          height={188}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            steer(e);
          }}
          onPointerMove={(e) => {
            if (e.buttons) steer(e);
          }}
          aria-label={label}
        />
        <RoundMessage
          status={round.status}
          over={(lives ? "Board cleared! " : "Game over! ") + score + " pts"}
        />
      </div>
      <div className="game-footer">
        <p id="game-help">
          <strong>Drag or use ← and → to steer.</strong>
          <br />
          {help}
        </p>
        <RoundControls {...round} />
      </div>
    </>
  );
}
