import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { GameId } from "../games";
import type { Effect } from "../sound";

export type Sound = (effect: Effect) => void;

export function useBest(game: GameId) {
  const key = `meenu:${game}:best`;
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem(key)) || 0;
    } catch {
      return 0;
    }
  });
  const saved = useRef(best);
  const record = useCallback(
    (value: number) => {
      if (
        !value ||
        (saved.current &&
          (game === "pixel-pairs"
            ? value >= saved.current
            : value <= saved.current))
      )
        return;
      saved.current = value;
      setBest(value);
      try {
        localStorage.setItem(key, String(value));
      } catch {
        /* Storage is optional. */
      }
    },
    [game, key],
  );
  return [best, record] as const;
}

export function usePause(pause: () => void) {
  useEffect(() => {
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [pause]);
}

type Status = "ready" | "running" | "over" | "paused";

// Keep the clock running across score updates, and throw away paused time.
export function useRound(
  start: () => void,
  tick: (dt: number) => boolean,
  sound: Sound,
) {
  const [status, setStatus] = useState<Status>("ready");
  const pause = useCallback(
    () => setStatus((s) => (s === "running" ? "paused" : s)),
    [],
  );
  usePause(pause);

  const action = () => {
    if (status === "running") {
      pause();
      return;
    }
    if (status !== "paused") start();
    setStatus("running");
    sound("open");
  };
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.code === "KeyP" && (status === "running" || status === "paused"))
      action();
  });
  useEffect(() => {
    const press = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);

  const frame = useEffectEvent(tick);
  useEffect(() => {
    if (status !== "running") return;
    let id = 0,
      prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.08, Math.max(0, (now - prev) / 1000));
      prev = now;
      if (!frame(dt)) {
        setStatus("over");
        return;
      }
      id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [status]);
  return { status, action };
}

export function RoundControls({
  status,
  action,
}: {
  status: Status;
  action: () => void;
}) {
  const Icon =
    status === "running" ? Pause : status === "over" ? RotateCcw : Play;
  return (
    <button
      type="button"
      data-initial
      className="pill primary"
      onClick={action}
    >
      <Icon size={19} aria-hidden strokeWidth={2.6} />
      {
        {
          running: "Pause",
          paused: "Resume",
          over: "Play again",
          ready: "Start game",
        }[status]
      }
    </button>
  );
}

export function RoundMessage({
  status,
  over,
}: {
  status: Status;
  over: string;
}) {
  return (
    <div className="game-state" role="status">
      {status === "over" ? (
        <span>{over}</span>
      ) : status === "paused" ? (
        <span>Paused</span>
      ) : null}
    </div>
  );
}
