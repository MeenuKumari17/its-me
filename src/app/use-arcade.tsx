"use client";

import { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";

import type { GameId } from "./games";

import { type Effect, playTone } from "./sound";

const Game = dynamic(() => import("./game"), { ssr: false });

export function useArcade() {
  const [enabled, setEnabled] = useState(false);
  const [game, setGame] = useState<GameId | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const sound = useCallback(
    (effect: Effect) => {
      if (enabled) playTone(effect);
    },
    [enabled],
  );

  const toggle = () => {
    if (!enabled) playTone("enable");
    setEnabled(!enabled);
  };
  const play = (id: GameId, trigger: HTMLButtonElement) => {
    opener.current = trigger;
    sound("open");
    setGame(id);
  };
  const close = () => {
    setGame(null);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  };
  const dialog = game && (
    <Game
      id={game}
      close={close}
      sound={sound}
      enabled={enabled}
      toggle={toggle}
    />
  );
  return { enabled, toggle, sound, play, dialog };
}
