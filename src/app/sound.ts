// All effects come from short, locally synthesized tones.
const tunes = {
  enable: [523, 659, 784],
  shift: [392, 784, 1047],
  jump: [392, 587],
  point: [880, 1175],
  lose: [370, 293, 196, 130],
  chomp: [247, 98, 131, 65],
  open: [392, 523],
  win: [523, 659, 784, 1047, 1319],
  flip: [493],
  miss: [196, 130],
  copied: [880, 1175],
};
let context: AudioContext | undefined;
export type Effect = keyof typeof tunes;

export function playTone(effect: Effect) {
  if (!window.AudioContext) return;
  context ??= new AudioContext();
  const ctx = context;
  if (ctx.state === "suspended") void ctx.resume();
  const length = effect === "lose" ? 0.115 : 0.068;
  tunes[effect].forEach((frequency, index) => {
    const t = ctx.currentTime + index * length;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(frequency, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.036, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length * 1.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length * 1.5);
  });
}
