import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type RefObject,
} from "react";
import gsap from "gsap";
import { roles } from "@/profile";
import type { Effect } from "./sound";

function press(stage: HTMLElement, advance: () => void) {
  const select = gsap.utils.selector(stage);
  const key = select(".keycap");
  const character = select(".mascot");
  const line = select(".title-line");
  const copy = select(".intro-copy");
  const particles = select(".pop i");
  const timeline = gsap.timeline();
  const move = 12;
  // Keep the shoes planted during the downstroke. The mascot occupies 432
  // of the 600 units in the key's coordinate system.
  timeline
    .to(key, { y: move, duration: 0.1, ease: "power2.in" }, 0)
    .to(
      character,
      { yPercent: (100 * move) / 432, duration: 0.1, ease: "power2.in" },
      0,
    )
    .to(
      line,
      {
        rotationX: 76,
        yPercent: -18,
        opacity: 0,
        duration: 0.11,
        ease: "power2.in",
      },
      0,
    )
    .to(copy, { opacity: 0, duration: 0.1 }, 0)
    .call(advance, [], 0.11)
    .to(key, { y: 0, duration: 0.31, ease: "elastic.out(1,.5)" }, 0.11)
    .to(
      character,
      { yPercent: -11, rotation: -6, duration: 0.18, ease: "power2.out" },
      0.11,
    )
    .to(
      character,
      { yPercent: 0, rotation: 0, duration: 0.2, ease: "power2.in" },
      0.29,
    )
    .to(
      character,
      {
        yPercent: -1.8,
        duration: 0.09,
        yoyo: true,
        repeat: 1,
        ease: "power2.out",
      },
      0.49,
    )
    .to(
      select(".footprints"),
      { opacity: 0.25, duration: 0.18, yoyo: true, repeat: 1 },
      0.11,
    )
    .fromTo(
      line,
      { rotationX: -70, yPercent: 28, opacity: 0.15 },
      {
        rotationX: 0,
        yPercent: 0,
        opacity: 1,
        duration: 0.38,
        stagger: 0.045,
        ease: "back.out(1.6)",
        immediateRender: false,
      },
      0.13,
    )
    .fromTo(
      copy,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: 0.3,
        ease: "power2.out",
        immediateRender: false,
      },
      0.16,
    );
  particles.forEach((dot, i) => {
    const angle = (i * 2 * Math.PI) / particles.length;
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    timeline.fromTo(
      dot,
      {
        opacity: 1,
        left: 50 + dx * 26 + "%",
        top: 42 + dy * 26 + "%",
        scale: 0.4,
      },
      {
        left: 50 + dx * (48 + (i % 3) * 3) + "%",
        top: 42 + dy * (40 + (i % 4) * 3) + "%",
        rotation: 135 * i,
        opacity: 0,
        scale: 1.15,
        ease: "power2.out",
        duration: 0.48 + 0.05 * (i % 3),
        immediateRender: false,
      },
      0.15,
    );
  });
  return timeline;
}

export function useShift(
  hero: RefObject<HTMLElement | null>,
  sound: (effect: Effect) => void,
) {
  const [index, setIndex] = useState(0);
  const animation = useRef<gsap.core.Timeline | null>(null);

  function shift() {
    // Complete the previous change before starting another, even on rapid taps.
    animation.current?.progress(1).revert();
    animation.current = null;
    const advance = () => setIndex((i) => (i + 1) % roles.length);
    sound("shift");
    if (
      !hero.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      advance();
    } else {
      animation.current = press(hero.current, advance);
    }
  }

  const onShortcut = useEffectEvent(shift);
  useEffect(() => {
    // Act on release only if Shift was used by itself. Keep keyboard selection,
    // Shift+Tab and other browser shortcuts untouched.
    let held = false;
    function cancel() {
      held = false;
    }
    function down(event: KeyboardEvent) {
      if (event.key === "Shift" && event.repeat) return;
      held =
        event.key === "Shift" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !event.defaultPrevented;
    }
    function up(event: KeyboardEvent) {
      const single = held && event.key === "Shift";
      cancel();
      if (
        !single ||
        event.defaultPrevented ||
        document.querySelector("dialog[open]")
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("input,textarea,select,[contenteditable]")
      )
        return;
      const title = hero.current?.querySelector("h1")?.getBoundingClientRect();
      if (title && title.bottom > 0 && title.top < window.innerHeight)
        onShortcut();
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", cancel);
    window.addEventListener("pointerdown", cancel);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("pointerdown", cancel);
      animation.current?.revert();
    };
  }, [hero]);
  return { index, shift };
}
