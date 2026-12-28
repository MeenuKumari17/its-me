import type { Effect } from "./sound";

export const WIDTH = 360;
export const HEIGHT = 166;
const FLOOR = 140;
const RUNNER = 44;
const palette: Record<string, string> = {
  k: "#24132c",
  w: "#fff4d8",
  b: "#e1aa95",
  r: "#ff4b21",
  y: "#ffb32c",
  a: "#ff845b",
  c: "#741c42",
  s: "#ffdf32",
  f: "#fff598",
  p: "#fc4b45",
};

const monitor = [
  "   kkkkkkkkkkkkkk ",
  "  kwwwwwwwwwwwwwwk",
  " kbbbwwkkkkkkkkkwk",
  " kbkbwkwwkkkkkkkwk",
  " kbkbwkkkwkkkwkkwk",
  " kbbbwkkkwwkkwwkwk",
  " kbbbwkkkwwkkwwkwk",
  " kbkbwkkkkkkkkkkwk",
  " kbkbwkkkwkkkwkkwk",
  " kbbbwkkkkwwwkkkwk",
  " kbbbwwkkkkkkkkkwk",
  " kbbbwwwwwwwwwwwwk",
  "  kbbwwrwwwkkkkwwk",
  "   kkkkkkkkkkkkkk ",
];

const bug = [
  "  k          k  ",
  "   k        k   ",
  "    kkkkkkkk    ",
  "  kkkppppppkkk  ",
  " kppppppppppppk ",
  " kkkkppppppkkkk ",
  "kkkwwkkppkkwwkkk",
  "kkkwwkkkkkkwwkkk",
  "kkkkkkkkkkkkkkkk",
  "  kkkk    kkkk  ",
  " kk  k    k  kk ",
  "kk  kk    kk  kk",
];
const coin = [
  "   cccc   ",
  "  cffffc  ",
  " cfsssyyc ",
  "cfsfasyyyc",
  "cfsfasyyyc",
  "cfsfasyyyc",
  "cfsfasyyyc",
  "cfsfasyyyc",
  " cysayyyc ",
  "  cyyyyc  ",
  "   cccc   ",
];

type Hurdle = { x: number; taken: boolean; cleared: boolean };
type Particle = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  t: number;
  color: string;
};
export type Run = ReturnType<typeof newRun>;

export function newRun() {
  return {
    distance: 0,
    altitude: 0,
    velocity: 0,
    score: 0,
    next: 0,
    hurdles: [{ x: 246, taken: false, cleared: false }] as Hurdle[],
    dust: [] as Particle[],
  };
}

function particles(
  run: Run,
  x: number,
  y: number,
  color: string,
  count: number,
) {
  for (let i = 0; i < count; i++) {
    run.dust.push({
      x,
      y,
      color,
      dx: Math.random() * 84 - 55,
      dy: -Math.random() * 80,
      t: 0.18 + Math.random() * 0.2,
    });
  }
}

export function jump(run: Run) {
  if (run.altitude > 0 || run.velocity !== 0) return false;
  run.velocity = 242;
  particles(run, RUNNER + 5, FLOOR - 2, "#ffdf99", 6);
  return true;
}

// Advance physics independently of display refresh rate. A coin adds a
// bonus point and its bug is still worth one point when cleared.
export function advance(run: Run, dt: number, sound: (effect: Effect) => void) {
  const speed = Math.min(246, 130 + run.distance / 72);
  const dx = speed * dt;
  run.distance += dx;
  if (run.velocity || run.altitude) {
    run.altitude += (run.velocity - 300 * dt) * dt;
    run.velocity -= 600 * dt;
    if (run.altitude <= 0) {
      run.altitude = run.velocity = 0;
      particles(run, RUNNER + 5, FLOOR - 1, "#ffc37d", 4);
    }
  }
  for (const p of run.dust) {
    p.x += p.dx * dt;
    p.y += p.dy * dt;
    p.dy += 300 * dt;
    p.t -= dt;
  }
  run.dust = run.dust.filter((p) => p.t > 0);
  for (const h of run.hurdles) {
    h.x -= dx;
    if (h.x < RUNNER + 18 && h.x + 15 > RUNNER + 4 && run.altitude < 11)
      return false;
    if (
      !h.taken &&
      h.x < RUNNER + 17 &&
      h.x + 12 > RUNNER + 3 &&
      run.altitude > 33
    ) {
      h.taken = true;
      run.score++;
      sound("point");
      particles(run, h.x + 8, FLOOR - 53, "#ffff96", 10);
    }
    if (!h.cleared && h.x + 16 < RUNNER) {
      h.cleared = true;
      run.score++;
      if (!h.taken) sound("point");
    }
  }
  run.hurdles = run.hurdles.filter((h) => h.x > -20);
  run.next -= dx;
  if (run.next <= 0) {
    run.next = speed * (1.17 + Math.random() * 0.72);
    const last = run.hurdles[run.hurdles.length - 1];
    run.hurdles.push({
      x: Math.max((last?.x ?? 0) + run.next, WIDTH + 4),
      taken: false,
      cleared: false,
    });
  }
  return true;
}

export function paint(ctx: CanvasRenderingContext2D, run: Run, over: boolean) {
  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function sprite(bitmap: string[], x: number, y: number, outline = false) {
    if (outline) {
      bitmap.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (palette[row[i]]) rect(x + i - 1, y + j - 1, 3, 3, "#ffefbd");
        }
      });
    }
    bitmap.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = palette[row[i]];
        if (color) rect(x + i, y + j, 1, 1, color);
      }
    });
  }
  const d = run.distance;
  const sky = ctx.createLinearGradient(0, 0, 0, 126);
  sky.addColorStop(0, "#ff513e");
  sky.addColorStop(0.53, "#ff9c62");
  sky.addColorStop(1, "#ffdc81");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (let j = -33; j <= 33; j++) {
    const r = Math.round(Math.sqrt(33 * 33 - j * j));
    if (j > 4 && (j % 7 === 0 || (j > 20 && j % 7 === 1))) continue;
    rect(257 - r, 65 + j, 2 * r + 1, 1, j < 8 ? "#fff4a3" : "#ffdf65");
  }
  for (let i = 0; i < 8; i++) {
    const x = ((i * 71 + 5000 - ((d * 0.06) % 500)) % 500) - 100;
    const y = 10 + ((i * 37) % 62);
    rect(x, y, 36, 2, "#ffcd86");
    rect(x + 8, y - 2, 18, 2, "#ffcd86");
    rect(x + 12, y - 4, 8, 2, "#ffcd86");
    rect(x + 39, y, 6, 1, "#ffe6a2");
  }
  for (let i = 0; i < 15; i++) {
    const x = (i * 97 + 420 - ((d * 0.02) % 420)) % 420;
    const y = (i * 73) % 67;
    rect(x - 1, y, 3, 1, "#fff4c3");
    rect(x, y - 1, 1, 3, "#fff4c3");
  }
  for (let layer = 0; layer < 3; layer++) {
    const color = ["#dc6570", "#a93d6a", "#642056"][layer];
    const step = [16, 24, 32][layer];
    const scroll = d * [0.08, 0.16, 0.29][layer];
    const start = Math.floor(scroll / step);
    for (let i = start; i <= start + Math.ceil(WIDTH / step); i++) {
      const x = i * step - scroll;
      const seed = Math.abs(Math.sin(i * 107.7 + layer * 17) * 387);
      const top = Math.floor(107 + layer * 14 - (seed % 40));
      rect(x, top, step - 1, HEIGHT - top, color);
      rect(x + 3, top - 4, step - 11, 4, color);
      if (i % 3 === 0) {
        rect(x + 7, top - 15, 1, 12, color);
        rect(x + 6, top - 16, 3, 2, "#ffdf85");
      }
      for (let j = top + 4; j < FLOOR; j += 7)
        for (let k = 3; k < step - 3; k += 5) {
          if ((i * k + j + Math.floor(seed)) % 5 < 2)
            rect(x + k, j, 2, 3, layer === 2 ? "#fa7552" : "#ffa069");
        }
    }
  }
  rect(0, FLOOR, WIDTH, 26, "#301032");
  rect(0, FLOOR, WIDTH, 2, "#ffdb73");
  for (let i = 0; i <= WIDTH + 26; i += 24) {
    const x = i - (d % 24);
    rect(x, FLOOR + 2, 22, 3, "#ce3660");
    rect(x, FLOOR + 5, 20, 2, "#87134e");
    rect(x, FLOOR + 7, 8, 1, "#5d1551");
    rect(x + 3, FLOOR + 12, 14, 5, "#4a1245");
    rect(x + 10, FLOOR + 18, 16, 4, "#3c133d");
  }
  for (const h of run.hurdles) {
    sprite(bug, h.x, FLOOR - 12, true);
    if (!h.taken)
      sprite(coin, h.x + 3, FLOOR - 61 + Math.round(2 * Math.sin(d / 16)));
  }
  for (const p of run.dust) rect(p.x, p.y, 2, 2, p.color);
  const up = run.altitude > 0;
  const step = Math.sin(d / 5);
  const x = RUNNER,
    y = FLOOR - run.altitude;
  const leg = up ? 5 : Math.round(step * 4);
  const bob = up ? 0 : Math.floor(Math.abs(step) * 2);
  rect(x + 3, FLOOR - 1, 17, 1, "#521b43");
  for (const [sx, dx] of [
    [6, -leg],
    [12, leg],
  ]) {
    rect(x + sx, y - 7 - bob, 2, 4 + bob, palette.k);
    rect(x + sx + Math.min(dx, 0), y - 5, Math.abs(dx) + 2, 2, palette.k);
    rect(x + sx + dx, y - 4, 6, 4, palette.k);
    rect(x + sx + dx + 1, y - 3, 4, 2, palette.r);
    rect(x + sx + dx + 4, y - 2, 2, 1, palette.w);
  }
  sprite(monitor, x, y - 20 - bob);
  if (over) {
    for (const i of [9, 13]) {
      rect(x + i, y - 16 - bob, 2, 4, palette.k);
      rect(x + i, y - 15 - bob, 2, 1, palette.w);
    }
  }
}
