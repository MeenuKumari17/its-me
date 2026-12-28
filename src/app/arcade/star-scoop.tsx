import { advanceSky, drawSky, newSky } from "./star-engine";
import { PaddleGame } from "./paddle-game";
import type { Sound } from "./shared";

export function StarScoop({ sound }: { sound: Sound }) {
  return (
    <PaddleGame
      sound={sound}
      game="star-scoop"
      init={newSky}
      step={advanceSky}
      draw={drawSky}
      label="Guide a flying saucer under the stars and avoid fiery meteors."
      help="Catch stars. Three meteor hits end the run."
    />
  );
}
