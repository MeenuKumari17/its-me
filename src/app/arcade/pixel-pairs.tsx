import { useEffect, useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { fruits, PixelIcon } from "./pixels";
import { useBest, type Sound } from "./shared";

const shifts: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowUp: -4,
  ArrowDown: 4,
};

function deal() {
  const cards = [...fruits, ...fruits];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function PixelPairs({ sound }: { sound: Sound }) {
  const [cards, setCards] = useState(deal);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [best, record] = useBest("pixel-pairs");
  const grid = useRef<HTMLDivElement>(null);
  const over = found.length === cards.length;

  useEffect(() => {
    if (open.length !== 2) return;
    const timer = setTimeout(() => setOpen([]), 720);
    return () => clearTimeout(timer);
  }, [open]);

  function reset() {
    setCards(deal());
    setMoves(0);
    setOpen([]);
    setFound([]);
    sound("open");
    grid.current?.querySelector("button")?.focus({ preventScroll: true });
  }
  function flip(i: number) {
    if (open.length === 2 || open.includes(i) || found.includes(i)) return;
    if (!open.length) {
      sound("flip");
      setOpen([i]);
      return;
    }
    setMoves(moves + 1);
    if (cards[open[0]] === cards[i]) {
      const won = found.length + 2 === cards.length;
      if (won) record(moves + 1);
      sound(won ? "win" : "point");
      setFound([...found, open[0], i]);
      setOpen([]);
    } else {
      sound("miss");
      setOpen([open[0], i]);
    }
  }
  return (
    <>
      <div className="game-hud">
        <div>
          Moves <b>{moves}</b>
        </div>
        <div>
          Pairs{" "}
          <b>
            {found.length / 2}/{fruits.length}
          </b>
        </div>
        <div>
          Best <b>{best || "—"}</b>
        </div>
      </div>
      <div className="pair-field">
        <div className="pair-grid" ref={grid}>
          {cards.map((fruit, index) => {
            const done = found.includes(index);
            const up = done || open.includes(index);
            return (
              <button
                type="button"
                className={`pair-tile ${done ? "matched" : up ? "flipped" : ""}`}
                key={index}
                data-initial={index === 0 ? true : undefined}
                aria-label={`Card ${index + 1}, ${up ? fruit : "face down"}${done ? ", matched" : ""}`}
                aria-disabled={up || open.length === 2}
                onClick={() => flip(index)}
                onKeyDown={(e) => {
                  const shift = shifts[e.key];
                  if (!shift) return;
                  e.preventDefault();
                  grid.current
                    ?.querySelectorAll("button")
                    [(index + shift + cards.length) % cards.length]?.focus();
                }}
              >
                {up ? (
                  <PixelIcon name={fruit} />
                ) : (
                  <span className="query-mark" aria-hidden>
                    ?
                  </span>
                )}
                {done && (
                  <Check className="pair-check" aria-hidden strokeWidth={4} />
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="game-footer">
        <p id="game-help" role="status">
          {over ? (
            <>
              <strong>All six pairs found!</strong>
              <br />
              {moves === 6
                ? "A perfect round."
                : `You finished in ${moves} moves.`}
            </>
          ) : (
            <>
              <strong>Flip two cards at a time.</strong>
              <br />
              Find all six pairs in the fewest moves.
            </>
          )}
        </p>
        <button type="button" className="pill primary" onClick={reset}>
          <RotateCcw size={18} aria-hidden />
          {over ? "Play again" : "New deal"}
        </button>
      </div>
    </>
  );
}
