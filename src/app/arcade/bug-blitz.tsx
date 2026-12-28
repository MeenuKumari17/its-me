import { useEffect, useEffectEvent, useRef, useState } from "react";
import { PixelIcon } from "./pixels";
import {
  RoundControls,
  RoundMessage,
  useBest,
  useRound,
  type Sound,
} from "./shared";

const duration = 20;
function nextSpot(last: number) {
  return (last + 1 + Math.floor(Math.random() * 8)) % 9;
}
export function BugBlitz({ sound }: { sound: Sound }) {
  const [best, record] = useBest("bug-blitz");
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(duration);
  const [spot, setSpot] = useState(4);
  const [feedback, setFeedback] = useState<{ at: number; hit: boolean } | null>(
    null,
  );
  const timer = useRef({ left: duration, stay: 1, feedback: 0 });
  function move() {
    timer.current.stay = 0.53 + 0.5 * (timer.current.left / duration);
    setSpot(nextSpot(spot));
  }
  const round = useRound(
    () => {
      timer.current = { left: duration, stay: 1, feedback: 0 };
      setTime(duration);
      setScore(0);
      setFeedback(null);
      setSpot(Math.floor(Math.random() * 9));
    },
    (dt) => {
      const clock = timer.current;
      clock.left = Math.max(0, clock.left - dt);
      clock.stay -= dt;
      if (time !== Math.ceil(clock.left)) setTime(Math.ceil(clock.left));
      if (clock.left <= 0) {
        record(score);
        setFeedback(null);
        sound(score > 0 ? "win" : "lose");
        return false;
      }
      if (clock.stay <= 0) move();
      if (clock.feedback > 0 && (clock.feedback -= dt) <= 0) setFeedback(null);
      return true;
    },
    sound,
  );
  function tap(index: number) {
    if (round.status !== "running") return;
    const hit = spot === index;
    if (hit) move();
    setScore((s) => (hit ? s + 1 : Math.max(0, s - 1)));
    setFeedback({ at: index, hit });
    timer.current.feedback = 0.28;
    sound(hit ? "point" : "miss");
  }
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (
      !e.repeat &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      /^[1-9]$/.test(e.key)
    )
      tap(Number(e.key) - 1);
  });
  useEffect(() => {
    const key = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <>
      <div className="game-hud">
        <div>
          Score <b>{score}</b>
        </div>
        <div>
          Time <b>{time}s</b>
        </div>
        <div>
          Best <b>{best}</b>
        </div>
      </div>
      <div className="bug-field">
        <div className="bug-grid">
          {Array.from({ length: 9 }, (_, i) => {
            const active =
              spot === i &&
              round.status !== "over" &&
              round.status !== "paused";
            return (
              <button
                type="button"
                key={i}
                className="burrow"
                onClick={() => tap(i)}
                disabled={round.status !== "running"}
                aria-label={`Hole ${i + 1}${active ? ", ladybug" : ""}`}
              >
                <span className="hole" />
                <span className="hole-index">{i + 1}</span>
                {active && (
                  <span className="ladybug">
                    <PixelIcon name="bug" />
                  </span>
                )}
                {feedback?.at === i && (
                  <b className="tap-result">{feedback.hit ? "+1" : "−1"}</b>
                )}
              </button>
            );
          })}
        </div>
        <RoundMessage status={round.status} over={`Time’s up! ${score} pts`} />
      </div>
      <div className="game-footer">
        <p id="game-help">
          <strong>Tap the ladybug or press 1–9.</strong>
          <br />
          An empty hole costs one point.
        </p>
        <RoundControls {...round} />
      </div>
    </>
  );
}
