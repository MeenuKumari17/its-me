import { advanceWall, drawWall, newWall } from "./brick-engine";
import { PaddleGame } from "./paddle-game";
import type { Sound } from "./shared";

export function BrickBurst({ sound }: { sound: Sound }) {
  return (
    <PaddleGame
      sound={sound}
      game="brick-burst"
      init={newWall}
      step={advanceWall}
      draw={drawWall}
      label="Bounce the ball off the paddle to break all 40 bricks."
      help="Smash all 40 bricks. You have three lives."
    />
  );
}
