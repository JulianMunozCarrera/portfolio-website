"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// ~ marks syntax. The rest is meaning. Short version of the Wheels In planner.
const LINES = [
  "~for (const ~room ~of ~rooms~) {",
  "~  const ~cost ~= ~wait ~* 8 + ~delay~;",
  "~  if (~cost ~< ~best~.~cost~) {",
  "~    ~best ~= { ~room~, ~cost ~};",
  "~  }",
  "~}",
];

export function SyntaxFade() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (still) {
        gsap.set(".syntax", { opacity: 0.12 });
        return;
      }
      const story = gsap.timeline({ scrollTrigger: { trigger: box.current, start: "top 72%", end: "top 12%", scrub: 0.4 } });
      story
        .to(".syntax", { opacity: 0, y: 26, rotate: () => gsap.utils.random(-28, 28), stagger: { each: 0.03, from: "random" }, ease: "power1.in" })
        .fromTo(".plain-words", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 });
    }, box);
    return () => context.revert();
  }, []);

  return (
    <div className="syntax-fade" ref={box}>
      <pre role="img" aria-label="A piece of code that loses its symbols and keeps only the words with meaning">
        {LINES.map((line) => (
          <code key={line} aria-hidden="true">
            {line.split("~").map((part, i) => (
              <span key={i} className={i % 2 ? "syntax" : "meaning"}>{part}</span>
            ))}
          </code>
        ))}
      </pre>
      <p className="plain-words">Try every room. Keep the one that costs people the least.</p>
    </div>
  );
}
