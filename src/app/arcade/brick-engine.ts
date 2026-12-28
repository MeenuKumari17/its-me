import type { Sound } from "./shared";

const width = 320,
  height = 188,
  paddleY = 169,
  half = 29,
  radius = 4;
const palette = ["#ff567f", "#ffac42", "#ffec53", "#52f0cb", "#6d95ff"];
const rows = palette.length,
  columns = 8,
  brickW = 34,
  brickH = 10;
type Point = { x: number; y: number };
type Shard = Point & { vx: number; vy: number; time: number; color: string };

export function newWall(preview = false) {
  return {
    x: 160,
    target: 160,
    score: 0,
    lives: 3,
    ball: { x: 160, y: preview ? 119 : paddleY - radius - 1, vx: 83, vy: -128 },
    delay: 0.6,
    trail: [] as Point[],
    particles: [] as Shard[],
    bricks: Array.from({ length: rows * columns }, (_, i) => ({
      x: 10 + (i % columns) * 38,
      y: 13 + Math.floor(i / columns) * 14,
      color: palette[Math.floor(i / columns)],
      broken: false,
    })),
  };
}
type Wall = ReturnType<typeof newWall>;

function moveBall(world: Wall, dt: number, sound: Sound) {
  const b = world.ball;
  const prevX = b.x,
    prevY = b.y;
  b.x += dt * b.vx;
  b.y += dt * b.vy;
  if (b.x < radius || b.x > width - radius) {
    b.x = Math.max(radius, Math.min(width - radius, b.x));
    b.vx *= -1;
  }
  if (b.y < radius) {
    b.y = radius;
    b.vy = Math.abs(b.vy);
  }
  if (
    prevY + radius <= paddleY &&
    b.y + radius >= paddleY &&
    Math.abs(b.x - world.x) <= half + radius
  ) {
    const angle = Math.max(-1, Math.min(1, (b.x - world.x) / half)) * 1.12;
    const speed = 155 + Math.min(70, world.score * 0.2);
    b.vx = speed * Math.sin(angle);
    b.vy = -speed * Math.cos(angle);
    b.y = paddleY - radius;
    sound("flip");
  }
  if (b.y > height + radius) {
    world.lives--;
    sound(world.lives ? "miss" : "lose");
    world.delay = 0.8;
    world.trail.length = 0;
    b.x = world.x;
    b.y = paddleY - radius - 1;
    b.vx = world.x < width / 2 ? 79 : -79;
    b.vy = -136;
    return;
  }
  for (const brick of world.bricks) {
    const { x, y, color } = brick;
    if (
      brick.broken ||
      b.x + radius <= x ||
      b.x - radius >= x + brickW ||
      b.y + radius <= y ||
      b.y - radius >= y + brickH
    )
      continue;
    brick.broken = true;
    if (prevX + radius <= x || prevX - radius >= x + brickW) {
      b.vx = -b.vx;
      b.x = prevX;
    } else {
      b.vy = -b.vy;
      b.y = prevY;
    }
    for (let i = 0; i < 12; i++) {
      world.particles.push({
        x: x + Math.random() * brickW,
        y: y + 5,
        vx: Math.random() * 96 - 48,
        vy: -Math.random() * 90,
        time: 0.18 + Math.random() * 0.26,
        color,
      });
    }
    world.score += 10;
    sound(world.score === rows * columns * 10 ? "win" : "point");
    break;
  }
}

export function advanceWall(
  world: Wall,
  dt: number,
  direction: number,
  sound: Sound,
) {
  const constrain = (x: number) => Math.max(half, Math.min(width - half, x));
  if (direction) world.target = constrain(world.x + direction * dt * 260);
  world.trail.unshift({ x: world.ball.x, y: world.ball.y });
  if (world.trail.length > 8) world.trail.pop();
  // Small steps keep the ball from crossing a brick or paddle between frames.
  const steps = Math.max(1, Math.ceil(dt * 160));
  const step = dt / steps;
  for (let i = 0; i < steps; i++) {
    const delta = constrain(world.target) - world.x;
    world.x += Math.sign(delta) * Math.min(Math.abs(delta), step * 540);
    if (world.delay > 0) {
      world.delay -= step;
      world.ball.x = world.x;
    } else moveBall(world, step, sound);
    if (!world.lives || world.score === rows * columns * 10) return false;
  }
  world.particles = world.particles.filter((p) => p.time > 0);
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += dt * 250;
    p.time -= dt;
  }
  return true;
}

export function drawWall(ctx: CanvasRenderingContext2D, world: Wall) {
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#120933");
  sky.addColorStop(1, "#40166e");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  for (let x = 0; x < width; x += 16) rect(x, 0, 1, height, "#9742e21c");
  for (let y = 0; y < height; y += 16) rect(0, y, 320, 1, "#9742e229");
  for (let i = 0; i < 110; i++)
    rect((i * 73) % 320, (i * i * 23) % 187, 1, 1, i % 3 ? "#ca8aff" : "white");
  for (const { x, y, color, broken } of world.bricks) {
    if (broken) continue;
    rect(x, y + 2, brickW, brickH, "#100829");
    rect(x, y, brickW, brickH, color);
    rect(x + 1, y, brickW - 2, 2, "#ffffff8c");
    rect(x + 1, y + 1, 4, 1, "white");
    rect(x, y + 8, brickW, 2, "#4413397d");
    rect(x + brickW - 2, y, 2, brickH, "#57185450");
  }
  for (const p of world.particles) rect(p.x, p.y, 3, 3, p.color);
  const x = world.x - half;
  rect(x, paddleY + 2, half * 2, 8, "#140932");
  rect(x, paddleY, half * 2, 8, "#38e5ff");
  rect(x + 9, paddleY, half * 2 - 18, 8, "#f5f7ff");
  rect(x + 12, paddleY + 2, half * 2 - 24, 4, "#ff6388");
  rect(x, paddleY + 6, half * 2, 2, "#16066379");
  world.trail.forEach((p, i) => {
    const size = 1 + Math.floor((8 - i) / 2);
    rect(
      p.x - size / 2,
      p.y - size / 2,
      size,
      size,
      i > 3 ? "#f05df875" : "#ff62ce",
    );
  });
  const b = world.ball;
  ctx.shadowColor = "#ff64d5";
  ctx.shadowBlur = 9;
  rect(b.x - 4, b.y - 2, 8, 4, "#fff374");
  rect(b.x - 2, b.y - 4, 4, 8, "#fff374");
  rect(b.x - 3, b.y - 3, 6, 6, "white");
  ctx.shadowBlur = 0;
}
