import { useEffect, useEffectEvent, useState } from "react";
import { RotateCcw } from "lucide-react";
import { BoardControls } from "./board";
import type { Sound } from "./shared";

type Mark = "X" | "O";
type Grid = (Mark | null)[];
const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
const blanks = (): Grid => Array(9).fill(null);

function victory(grid: Grid) {
  return lines.find(
    ([a, b, c]) => grid[a] && grid[a] === grid[b] && grid[b] === grid[c],
  );
}

function chooseCell(grid: Grid) {
  const free = grid.flatMap((cell, i) => (cell ? [] : [i]));
  // Win if possible, then block. Vary the other moves to leave room for forks.
  for (const mark of ["O", "X"] as const) {
    const index = free.find((i) => victory(grid.with(i, mark)));
    if (index !== undefined) return index;
  }
  if (!grid[4]) return 4;
  return free[Math.floor(Math.random() * free.length)];
}

function Piece({ mark }: { mark: Mark }) {
  const shape =
    mark === "X"
      ? "M22 22L78 78M22 78L78 22"
      : "M50 18a32 32 0 1 1 0 64a32 32 0 1 1 0-64";
  return (
    <svg viewBox="0 0 100 108" fill="none" strokeLinecap="round" aria-hidden>
      <path
        d={shape}
        stroke="currentColor"
        strokeWidth="27"
        transform="translate(0 5)"
      />
      <path d={shape} stroke="currentColor" strokeWidth="26" />
      <path
        d={shape}
        stroke={mark === "X" ? "#ff5482" : "#38bdfb"}
        strokeWidth="17"
      />
      <path
        d={mark === "X" ? "M20 19L28 27M77 19L69 27" : "M21 32Q28 20 42 17"}
        stroke="#fff7d7"
        strokeWidth="5"
      />
    </svg>
  );
}

export function TicTacToe({ sound }: { sound: Sound }) {
  const [solo, setSolo] = useState(true);
  const [grid, setGrid] = useState(blanks);
  const line = victory(grid);
  const winner = line && grid[line[0]];
  const done = !!winner || grid.every(Boolean);
  const turn = grid.filter(Boolean).length % 2 ? "O" : "X";
  const waiting = !done && solo && turn === "O";
  const player = (mark: Mark) =>
    solo ? (mark === "X" ? "You" : "Computer") : "Player " + mark;

  function place(index: number) {
    const next = grid.with(index, turn);
    setGrid(next);
    if (victory(next)) sound(solo && turn === "O" ? "lose" : "win");
    else sound(next.every(Boolean) ? "miss" : "flip");
  }
  const respond = useEffectEvent(() => place(chooseCell(grid)));
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(respond, 480);
    return () => window.clearTimeout(timer);
  }, [waiting]);

  function reset(mode: boolean) {
    setSolo(mode);
    setGrid(blanks());
    sound("open");
  }
  const message = winner
    ? solo && winner === "X"
      ? "You win!"
      : player(winner) + " wins!"
    : done
      ? "It’s a draw!"
      : waiting
        ? "Thinking…"
        : solo
          ? "Your turn"
          : player(turn) + "’s turn";
  return (
    <>
      <BoardControls solo={solo} reset={reset} />
      <div className="board-scene">
        <div className="board-square tic-grid">
          {grid.map((mark, i) => (
            <button
              type="button"
              key={i}
              className={line?.includes(i) ? "winning" : ""}
              data-initial={i === 0 ? true : undefined}
              aria-label={`Row ${1 + Math.floor(i / 3)}, column ${1 + (i % 3)}, ${mark ?? "empty"}`}
              aria-disabled={done || waiting || !!mark}
              onClick={() => {
                if (!mark && !done && !waiting) place(i);
              }}
            >
              {mark && <Piece mark={mark} />}
            </button>
          ))}
        </div>
        <div className="board-panel">
          <div className="players">
            {(["X", "O"] as const).map((mark) => (
              <div
                key={mark}
                className={mark === (done ? winner : turn) ? "active" : ""}
              >
                <Piece mark={mark} /> {player(mark)}
              </div>
            ))}
          </div>
          <strong className="board-status" role="status">
            {message}
          </strong>
          <p id="game-help">
            Line up three marks in a row, column or diagonal.
          </p>
          {done && (
            <button
              className="pill primary"
              type="button"
              onClick={() => reset(solo)}
            >
              <RotateCcw size={18} aria-hidden /> Play again
            </button>
          )}
        </div>
      </div>
    </>
  );
}
