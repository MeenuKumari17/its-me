export const games = {
  "byte-dash": {
    title: "Byte Dash",
    genre: "Runner",
    shell: "#ff9c66",
    description: "Jump over bugs and collect coins.",
  },
  "pixel-pairs": {
    title: "Pixel Pairs",
    genre: "Memory",
    shell: "#ff9fca",
    description: "Match the fruit in as few moves as possible.",
  },
  "star-scoop": {
    title: "Star Scoop",
    genre: "Catch",
    shell: "#9aafff",
    description: "Catch falling stars and avoid meteors.",
  },
  "bug-blitz": {
    title: "Bug Blitz",
    genre: "Reflex",
    shell: "#66e4b9",
    description: "Tap as many ladybugs as you can in 20 seconds.",
  },
  "tic-tac-toe": {
    title: "Tic-Tac-Toe",
    genre: "Strategy",
    shell: "#ffda52",
    description: "Get three in a row against the computer or a friend.",
  },
  "snakes-ladders": {
    title: "Snakes & Ladders",
    genre: "Board",
    shell: "#5de0df",
    description: "Race to the finish, climb ladders and watch out for snakes.",
  },
  "brick-burst": {
    title: "Brick Burst",
    genre: "Arcade",
    shell: "#be9bff",
    description: "Bounce the ball off your paddle to smash every brick.",
  },
} as const;

export type GameId = keyof typeof games;
export const gameIds = Object.keys(games) as GameId[];
export const featuredGames = gameIds.slice(0, 4);
