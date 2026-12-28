"use client";
import { useEffect, useRef } from "react";
import { Gamepad2, X } from "lucide-react";
import gsap from "gsap";
import { SoundButton } from "./hero";
import { games, type GameId } from "./games";
import { ByteDash } from "./arcade/byte-dash";
import { PixelPairs } from "./arcade/pixel-pairs";
import { BugBlitz } from "./arcade/bug-blitz";
import { StarScoop } from "./arcade/star-scoop";
import { TicTacToe } from "./arcade/tic-tac-toe";
import { SnakesLadders } from "./arcade/snakes-ladders";
import { BrickBurst } from "./arcade/brick-burst";
import type { Sound } from "./arcade/shared";

const players = {
  "byte-dash": ByteDash,
  "pixel-pairs": PixelPairs,
  "star-scoop": StarScoop,
  "bug-blitz": BugBlitz,
  "tic-tac-toe": TicTacToe,
  "snakes-ladders": SnakesLadders,
  "brick-burst": BrickBurst,
} satisfies Record<GameId, React.ComponentType<{ sound: Sound }>>;

export default function Game({
  id,
  close,
  sound,
  enabled,
  toggle,
}: {
  id: GameId;
  close: () => void;
  enabled: boolean;
  toggle: () => void;
  sound: Sound;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const Player = players[id];
  useEffect(() => {
    const element = dialog.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    element.showModal();
    element
      .querySelector<HTMLElement>("[data-initial]")
      ?.focus({ preventScroll: true });
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(element, {
        scale: 0.88,
        y: 32,
        duration: 0.36,
        ease: "back.out(1.6)",
      });
    });
    return () => {
      root.style.overflow = overflow;
      mm.revert();
      element.close();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="game-title"
      aria-describedby="game-help"
      className={`console ${id}`}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="console-inside">
        <div className="console-top">
          <h2 id="game-title">
            <Gamepad2 aria-hidden />
            {games[id].title}
          </h2>
          <SoundButton enabled={enabled} toggle={toggle} />
          <button
            type="button"
            aria-label="Close game"
            onClick={close}
            className="icon-button"
          >
            <X />
          </button>
        </div>
        <Player sound={sound} />
      </div>
    </dialog>
  );
}
