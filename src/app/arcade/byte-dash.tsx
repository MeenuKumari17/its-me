"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Pause, ArrowUp } from "lucide-react";
import { useBest, usePause, type Sound } from "./shared";
import { advance, newRun, paint, jump, HEIGHT, WIDTH } from "../game-engine";

type Status = "ready" | "running" | "over" | "paused";

const buttons = {
  ready: { icon: Play, label: "Start game" },
  running: { icon: ArrowUp, label: "Jump" },
  paused: { icon: Play, label: "Resume" },
  over: { icon: RotateCcw, label: "Play again" },
};

export function ByteDash({ sound }: { sound: Sound }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const actionButton = useRef<HTMLButtonElement>(null);
  const run = useRef(newRun());
  const [status, setStatus] = useState<Status>("ready");
  const [score, setScore] = useState(0);
  const [best, record] = useBest("byte-dash");
  const isRunning = status === "running";
  const pause = useCallback(() => {
    setStatus((state) => (state === "running" ? "paused" : state));
  }, []);

  usePause(pause);

  const action = useCallback(() => {
    if (status === "running") {
      if (jump(run.current)) sound("jump");
    } else {
      if (status !== "paused") {
        run.current = newRun();
        setScore(0);
      }
      sound("open");
      setStatus("running");
    }
  }, [status, sound]);

  useEffect(() => {
    const keydown = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.code === "KeyP") {
        if (!e.repeat) {
          if (isRunning) pause();
          else if (status === "paused") action();
        }
        return;
      }
      if (e.code !== "Space" && e.code !== "ArrowUp") return;
      if (
        e.code === "Space" &&
        e.target instanceof HTMLButtonElement &&
        e.target !== actionButton.current &&
        e.target.matches(":focus-visible")
      )
        return;
      e.preventDefault();
      if (!e.repeat) action();
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [action, pause, isRunning, status]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const world = run.current;
    if (!isRunning) {
      paint(ctx, world, status === "over");
      return;
    }
    let frame = 0;
    let prev = performance.now();
    function step(t: number) {
      const dt = Math.min(0.05, Math.max(0, (t - prev) / 1000));
      prev = t;
      const old = world.score;
      const alive = advance(world, dt, sound);
      if (world.score !== old) {
        setScore(world.score);
        record(world.score);
      }
      paint(ctx!, world, !alive);
      if (alive) frame = requestAnimationFrame(step);
      else {
        sound("lose");
        setStatus("over");
      }
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [isRunning, record, status, sound]);

  const { icon: Icon, label } = buttons[status];
  return (
    <>
      <div className="game-hud">
        <div>
          Score <b>{String(score).padStart(3, "0")}</b>
        </div>
        <div>
          Best <b>{String(best).padStart(3, "0")}</b>
        </div>
      </div>
      <div
        className="game-view"
        onPointerDown={(e) => {
          if (e.isPrimary && e.button === 0) {
            actionButton.current?.focus({ preventScroll: true });
            action();
          }
        }}
      >
        <canvas
          ref={canvas}
          width={WIDTH}
          height={HEIGHT}
          aria-label="Byte runs through a city at sunset. Jump over bugs and grab coins."
        />
        <div className="game-state" role="status">
          {status === "over" ? (
            <span>Game over!</span>
          ) : status === "paused" ? (
            <span>Paused</span>
          ) : null}
        </div>
      </div>
      <div className="game-footer">
        <p id="game-help">
          <strong>Tap or press Space to jump.</strong>
          <br />
          Dodge the bugs and collect coins.
        </p>
        <div className="game-keys">
          {isRunning && (
            <button
              className="icon-button"
              title="Pause (P)"
              aria-label="Pause game"
              onClick={pause}
              type="button"
            >
              <Pause size={19} />
            </button>
          )}
          <button
            className="pill primary"
            onClick={action}
            data-initial
            ref={actionButton}
            type="button"
          >
            <Icon size={19} aria-hidden strokeWidth={2.7} />
            {label}
          </button>
        </div>
      </div>
    </>
  );
}
