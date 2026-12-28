"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ArrowRight, Play, Shuffle } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile, projects, projectTags, type ProjectTag } from "@/profile";
import { Rays, Sparkle } from "./art";
import { games, gameIds, featuredGames, type GameId } from "./games";
import "./arcade.css";
import { PlayerPass } from "./player-pass";
import "./about.css";
import type { Effect } from "./sound";

const filters = ["All", ...projectTags] as const;

function useEntrance() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const section = ref.current!;
      gsap.from(section.querySelectorAll(".reveal"), {
        scrollTrigger: { trigger: section, start: "top 92%", once: true },
        ease: "power3.out",
        duration: 0.78,
        y: 30,
        opacity: 0,
        stagger: 0.09,
        clearProps: "transform,opacity",
      });
    });
    return () => mm.revert();
  }, []);
  return ref;
}

export function Work() {
  const ref = useEntrance();
  const grid = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<"All" | ProjectTag>("All");
  const items = projects.filter(
    (p) => filter === "All" || p.tags.includes(filter),
  );
  useEffect(() => {
    ScrollTrigger.refresh();
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.from(".project", {
          opacity: 0,
          y: 18,
          stagger: 0.05,
          ease: "power2.out",
          duration: 0.43,
          clearProps: "opacity,transform",
        });
      },
      grid,
    );
    return () => mm.revert();
  }, [filter]);

  return (
    <section
      ref={ref}
      className="work wrap"
      id="work"
      aria-labelledby="work-title"
    >
      <div className="work-heading reveal">
        <h2 id="work-title" className="section-heading">
          Selected work<span>.</span>
        </h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === filter}
              onClick={() => setFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <span role="status" className="sr-only">
        {items.length} {items.length === 1 ? "project" : "projects"} shown
      </span>
      <div ref={grid} className="projects reveal">
        {items.map((project, index) => (
          <a
            key={project.name}
            className="project"
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={project.name + " (opens in a new tab)"}
            aria-describedby={`project-description-${index}`}
          >
            <div
              className="project-art"
              style={{ backgroundColor: project.backdrop }}
            >
              <div className="browser">
                <div className="chrome">
                  <i />
                  <i />
                  <i />
                </div>
                <Image
                  loading="lazy"
                  alt=""
                  width={1360}
                  height={820}
                  src={project.image}
                  sizes="(max-width:760px) 80vw, (max-width:1600px) 38vw, 660px"
                />
              </div>
            </div>
            <div className="project-info">
              <div>
                <div className="project-title">
                  <h3>{project.name}</h3>
                  {project.tags.includes("AI") && (
                    <span className="ai-tag">
                      <Sparkle /> AI
                    </span>
                  )}
                </div>
                <p id={`project-description-${index}`}>{project.description}</p>
              </div>
              <span className="project-launch">
                <ArrowUpRight aria-hidden />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Games({
  play,
  full = false,
}: {
  full?: boolean;
  play: (id: GameId, trigger: HTMLButtonElement) => void;
}) {
  const ref = useEntrance();
  const lineup = full ? gameIds : featuredGames;
  const Heading = full ? "h1" : "h2";
  const lastGame = useRef<GameId | null>(null);
  const pick = (id: GameId, trigger: HTMLButtonElement) => {
    lastGame.current = id;
    play(id, trigger);
  };
  function surprise(trigger: HTMLButtonElement) {
    const options = lineup.filter((id) => id !== lastGame.current);
    pick(
      options[Math.floor(Math.random() * options.length)] ?? lineup[0],
      trigger,
    );
  }

  return (
    <section
      ref={ref}
      id="games"
      className="games-section"
      aria-labelledby="games-title"
    >
      <div className="wrap">
        <div className="games-heading reveal">
          <Heading className="section-heading" id="games-title">
            Mini games<span>.</span>
          </Heading>
          <button
            className="pill surprise"
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => surprise(event.currentTarget)}
          >
            <Shuffle size={20} aria-hidden /> Surprise me
          </button>
        </div>
        <div className="cartridges">
          {lineup.map((id, i) => {
            const { title, genre, shell, description } = games[id];
            return (
              <div className="game-choice reveal" key={id}>
                <button
                  type="button"
                  className="cartridge"
                  style={{ backgroundColor: shell }}
                  onClick={(event) => pick(id, event.currentTarget)}
                  aria-haspopup="dialog"
                  aria-label={`Play ${title}`}
                  aria-describedby={`game-desc-${id}`}
                >
                  <span className="sr-only" id={`game-desc-${id}`}>
                    {description}
                  </span>
                  <span className="cart-top">
                    <i /> {String(i + 1).padStart(2, "0")} / {genre}
                    <i />
                  </span>
                  <span className="cart-art">
                    <Image
                      alt={title}
                      loading={full ? "eager" : "lazy"}
                      src={`/${id}.png`}
                      width={1536}
                      height={1024}
                      sizes="(max-width: 900px) 42vw, (max-width: 1600px) 19vw, 300px"
                    />
                  </span>
                  <span className="cart-bottom">
                    <span>
                      <Play fill="currentColor" aria-hidden />
                      Play
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
        {!full && (
          <Link className="pill view-more" href="/mini-games">
            View more <ArrowRight size={21} aria-hidden />
          </Link>
        )}
      </div>
    </section>
  );
}

export function About({ sound }: { sound: (effect: Effect) => void }) {
  const ref = useEntrance();
  return (
    <section
      className="about wrap"
      ref={ref}
      id="about"
      aria-labelledby="about-title"
    >
      <div className="bio">
        <h2 className="section-heading reveal" id="about-title">
          <Rays />
          About me<span>.</span>
        </h2>
        <p className="bio-lead reveal">
          I’m <strong>{profile.name}</strong>, a developer who makes the web a
          little more playful.
        </p>
        <p className="reveal">
          I’ve built a website for Himalayan treks, a game about recycling, and
          a chatbot for Studio Vitamin-D.
        </p>
        <p className="reveal">
          Making games taught me to care about the split second after a click.
          I’ll happily tweak a button’s bounce the same way I’d tune a
          character’s jump.
        </p>
      </div>
      <PlayerPass sound={sound} />
    </section>
  );
}
