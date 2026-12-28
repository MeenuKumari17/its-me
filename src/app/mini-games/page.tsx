import type { Metadata } from "next";
import { profile } from "@/profile";
import { Library } from "./library";

export const metadata: Metadata = {
  title: `Mini games — ${profile.name}`,
  description:
    "Play quick arcade games, puzzles and board games solo or with a friend.",
};

export default function MiniGames() {
  return <Library />;
}
