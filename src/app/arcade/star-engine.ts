import type { Sound } from "./shared";

export const width = 320;
export const height = 188;
const shipY = height - 24;
type Drop = { x: number; y: number; hazard: boolean; speed: number };
type Speck = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  life: number;
  color: string;
};

export function newSky(preview = false) {
  return {
    x: width / 2,
    target: width / 2,
    score: 0,
    lives: 3,
    elapsed: 0,
    delay: 0.15,
    shield: 0,
    lean: 0,
    particles: [] as Speck[],
    drops: (preview
      ? [
          { x: 51, y: 58, hazard: false, speed: 0 },
          { x: 178, y: 83, hazard: false, speed: 0 },
          { x: 92, y: 110, hazard: true, speed: 0 },
          { x: 270, y: 126, hazard: false, speed: 0 },
          { x: 221, y: 35, hazard: true, speed: 0 },
        ]
      : []) as Drop[],
  };
}
type Sky = ReturnType<typeof newSky>;

function burst(world: Sky, item: Drop) {
  for (let i = 0; i < 14; i++) {
    const angle = (i * Math.PI) / 7;
    const speed = 25 + Math.random() * 55;
    world.particles.push({
      x: item.x,
      y: item.y,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      life: 0.14 + Math.random() * 0.24,
      color: i % 3 === 0 ? "#fff" : item.hazard ? "#fc5868" : "#ffdc30",
    });
  }
}

export function advanceSky(
  world: Sky,
  dt: number,
  direction: number,
  sound: Sound,
) {
  world.elapsed += dt;
  world.shield = Math.max(0, world.shield - dt);
  const bound = (x: number) => Math.max(17, Math.min(width - 17, x));
  const pace = Math.min(1, world.elapsed / 60);
  if (direction) world.target = bound(world.x + direction * 238 * dt);
  const delta = bound(world.target) - world.x;
  const step = Math.sign(delta) * Math.min(Math.abs(delta), dt * 355);
  world.x += step;
  world.lean +=
    ((step / Math.max(0.001, dt)) * 0.0005 - world.lean) * Math.min(1, dt * 12);

  world.delay -= dt;
  if (world.delay <= 0) {
    const first = world.elapsed < 1.5;
    const hazard = !first && Math.random() < 0.29 + pace * 0.15;
    const x = first
      ? 160
      : hazard && Math.random() < 0.4
        ? world.x
        : 16 + Math.random() * (width - 32);
    world.drops.push({ x, y: -12, hazard, speed: 74 + pace * 67 });
    world.delay = 0.62 - 0.32 * pace;
  }
  for (const drop of world.drops) {
    drop.y += dt * drop.speed;
    const hit =
      Math.abs(drop.x - world.x) < (drop.hazard ? 20 : 24) &&
      Math.abs(drop.y - shipY) < (drop.hazard ? 12 : 15);
    if (!hit) continue;
    if (!drop.hazard) {
      world.score += 1;
      sound("point");
      burst(world, drop);
    } else if (!world.shield) {
      world.lives--;
      world.shield = 1.25;
      burst(world, drop);
      sound(world.lives ? "miss" : "lose");
    }
    drop.y = height + 32;
    if (world.lives === 0) break;
  }
  world.drops = world.drops.filter((d) => d.y < height + 22);
  world.particles = world.particles.filter((p) => {
    p.x += p.dx * dt;
    p.y += p.dy * dt;
    p.life -= dt;
    return p.life > 0;
  });
  return world.lives > 0;
}

const palette: Record<string, string> = {
  k: "#170d4a",
  w: "#fffaff",
  a: "#4decff",
  b: "#268bff",
  c: "#3050bc",
  g: "#9678fb",
  y: "#ffe034",
  o: "#ff9816",
  r: "#ff4e48",
  s: "#775280",
  d: "#413268",
  l: "#d29493",
};
const star = [
  "       kk       ",
  "      koyk      ",
  "      kwyk      ",
  "     kwyyyk     ",
  "  kkkwyyyyykkk  ",
  " kkwwyyyyyyyyokk",
  " koyyyyyyyyyyok ",
  "  koykyyykyyok  ",
  "   kokyyykyok   ",
  "   koyyyyyyok   ",
  "   kyyyyyyyok   ",
  "  koyyyoyyyook  ",
  "  koyookkooyok  ",
  "  kookk  kkook  ",
  "  kkk      kkk  ",
];
const meteor = [
  "    kkkkkkk    ",
  "   kllllllsk   ",
  "  klsssssdssk  ",
  " kllsdddsdsssk ",
  " klsddddsssgsk ",
  "klssdddssssssdk",
  "klssssssssddsdk",
  "kslssssssdddddk",
  "kdsssddssdddsdk",
  " kdsddssssssdk ",
  " kddssssssdddk ",
  "  kdddddddddk  ",
  "    kkkkkkk    ",
];
const ufo = [
  "           kkkkkkk           ",
  "         kkwwaaaabkk         ",
  "        kwwabbbbbbbck        ",
  "       kwabbbbbbbbbcck       ",
  "      kwabbbkkbbbkkbcck      ",
  "      kabbbbkwbbbkwbcck      ",
  "     kabbbbbkkbbbkkbccck     ",
  "     kabbabbbbbbbbbaccck     ",
  "   kkkbbbbbbkkkkkkbccckkkk   ",
  "  kwwwkccbbbbbbbbccckkwwwgk  ",
  " kwwwwwkkkkkkkkkkkkkwwwwgggk ",
  "kwwwwwwwwwwwwwwwwwwwwgggggggk",
  "kgggyygggggggyyygggggggyyggck",
  " kccyycccccccyyycccccccyycck ",
  "  kkccccccccccccccccccccckk  ",
  "    kkkkkkkkkkkkkkkkkkkkk    ",
  "          kaaaaabbk          ",
  "           kkkkkkk           ",
];

function sprite(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  cx: number,
  cy: number,
) {
  const left = Math.round(cx - rows[0].length / 2),
    top = Math.round(cy - rows.length / 2);
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === " ") continue;
      ctx.fillStyle = palette[row[i]];
      ctx.fillRect(left + i, top + j, 1, 1);
    }
  });
}

export function drawSky(ctx: CanvasRenderingContext2D, world: Sky) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#120d43");
  sky.addColorStop(0.72, "#28259f");
  sky.addColorStop(1, "#6441d4");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  const t = world.elapsed;
  for (let i = 0; i < 128; i++) {
    const x = (i * 173 + Math.round(Math.sin(i) * 29)) % width;
    const y = Math.round((i * 61 + t * (4 + (i % 12))) % height);
    ctx.fillStyle = i % 9 ? "#8085ec" : "#fff";
    ctx.fillRect(x, y, 1, 1);
    if (i % 11 === 0) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }
  // A distant ringed planet and banks of violet clouds.
  ctx.save();
  ctx.translate(263, 48);
  ctx.rotate(-0.35);
  for (let y = -21; y <= 21; y++) {
    const r = Math.floor(Math.sqrt(441 - y * y));
    ctx.fillStyle =
      y < -14
        ? "#df99ff"
        : y < -8 || (y > 2 && y < 8)
          ? "#9057e9"
          : y < 6
            ? "#b46ffb"
            : "#6940cb";
    ctx.fillRect(-r, y, r * 2, 1);
  }
  ctx.strokeStyle = "#eb9fde";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 35, 6, 0, -0.92, Math.PI + 0.92);
  ctx.stroke();
  ctx.restore();
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < width; x += 3) {
      const ripple =
        Math.cos(x / 8 + layer) * 4 +
        Math.sin(x / 16) * 5 +
        Math.sin(x / 4 + 2 * layer) * 2;
      const y = Math.round(
        185 + layer * 9 - 40 * Math.pow(Math.abs(x - 160) / 160, 3) + ripple,
      );
      ctx.fillStyle = ["#7852ec", "#4631af", "#251d71"][layer];
      ctx.fillRect(x, y, 3, Math.max(0, height - y));
    }
  }
  for (const d of world.drops) {
    if (d.hazard) {
      const x = Math.round(d.x),
        y = Math.round(d.y);
      for (let j = 0; j < 13; j++) {
        const span = 7 - Math.round(j / 2);
        ctx.fillStyle = "#ff5152";
        ctx.fillRect(x - span, y - j - 3, span * 2, 1);
        ctx.fillStyle = "#ffb125";
        ctx.fillRect(x - span + 2, y - j - 3, Math.max(0, span * 2 - 4), 1);
      }
      sprite(ctx, meteor, x, y);
    } else {
      sprite(ctx, star, d.x, d.y);
    }
  }
  for (const p of world.particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
  }
  ctx.save();
  ctx.translate(Math.round(world.x), shipY);
  ctx.rotate(world.lean);
  if (world.shield > 0) {
    ctx.lineWidth = 1.75;
    ctx.strokeStyle = "#5efdff";
    ctx.beginPath();
    ctx.ellipse(0, 0, 23, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#48bdff";
  ctx.fillRect(-4, 10, 8, 4);
  ctx.fillStyle = "#87ffff";
  ctx.fillRect(-2, 11, 4, 5 + Math.round(2 * Math.sin(t * 36)));
  ctx.scale(1.22, 1.22);
  sprite(ctx, ufo, 0, 0);
  ctx.restore();
}
