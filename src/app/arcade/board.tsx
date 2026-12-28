import { Bot, RotateCcw, UsersRound } from "lucide-react";

export function BoardControls({
  solo,
  reset,
}: {
  solo: boolean;
  reset: (solo: boolean) => void;
}) {
  return (
    <div className="board-controls">
      <div role="group" aria-label="Opponent">
        <button
          type="button"
          aria-pressed={solo}
          onClick={() => {
            if (!solo) reset(true);
          }}
        >
          <Bot aria-hidden /> Vs computer
        </button>
        <button
          type="button"
          aria-pressed={!solo}
          onClick={() => {
            if (solo) reset(false);
          }}
        >
          <UsersRound aria-hidden /> 2 players
        </button>
      </div>
      <button
        type="button"
        className="board-reset"
        onClick={() => reset(solo)}
        aria-label="Restart game"
      >
        <RotateCcw aria-hidden /> <span>Restart</span>
      </button>
    </div>
  );
}
