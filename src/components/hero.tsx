"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { me, story } from "@/config/portfolio";
import { isSoundOn, playString, soundOff, soundOn, watchSound } from "@/lib/strings";
import type { NeckScene } from "@/three/neck-scene";

// A short tune for the sound button, as [string, fret]
const TUNE = [
  [1, 3], [2, 2], [3, 0], [4, 1], [5, 0], [4, 1], [3, 0], [2, 2],
  [0, 3], [2, 0], [3, 0], [4, 3], [5, 3], [4, 3], [3, 0], [2, 0],
  [0, 0], [2, 2], [3, 0], [4, 0], [5, 3], [4, 0], [3, 0], [2, 2],
  [2, 0], [3, 2], [4, 3], [5, 2], [4, 3], [3, 2], [2, 0], [2, 0],
  [1, 3], [2, 2], [3, 0], [4, 1], [5, 0],
];

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<NeckScene | null>(null);
  const tune = useRef<ReturnType<typeof setTimeout>[]>([]);
  const sound = useSyncExternalStore(watchSound, isSoundOn, () => false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const box = section.current!;
    const view = canvas.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false;
    let cleanup = () => {};

    async function start() {
      const font = getComputedStyle(document.body).fontFamily.split(",")[0];
      const [{ createNeckScene }] = await Promise.all([import("@/three/neck-scene"), document.fonts.load(`900 100px ${font}`).catch(() => [])]);
      if (gone) return;
      const neck = createNeckScene({ canvas: view, name: me.name, font, still, onPluck: (s, f) => playString(s, f) });
      scene.current = neck;
      neck.resize();
      view.dataset.ready = "true";

      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        ScrollTrigger.create({
          trigger: box,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => neck.setProgress(self.progress),
          onRefresh: (self) => neck.setProgress(self.progress),
        });
        gsap.to(".hero-intro", {
          autoAlpha: 0,
          scrollTrigger: { trigger: box, start: "top top", end: "+=45%", scrub: true },
        });
        // Each story shows only while it is over the sky
        gsap.utils.toArray<HTMLElement>(".story li").forEach((stop, i, all) => {
          const text = stop.firstElementChild;
          gsap.fromTo(text, { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { trigger: stop, start: "top 42%", end: "top 14%", scrub: true } });
          if (i < all.length - 1) {
            gsap.fromTo(text, { autoAlpha: 1 }, { autoAlpha: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: stop, start: "top -8%", end: "top -24%", scrub: true } });
          }
        });
      }, box);

      const seen = new IntersectionObserver(([entry]) => neck.setRunning(entry.isIntersecting));
      seen.observe(view);
      const resize = () => neck.resize();
      const keys = (event: KeyboardEvent) => {
        const string = Number(event.key) - 1;
        if (string >= 0 && string < 6 && box.getBoundingClientRect().bottom > 0) neck.pluck(string);
      };
      window.addEventListener("resize", resize);
      window.addEventListener("keydown", keys);
      // One strum to show that the strings move
      const strum = still ? [] : [0, 1, 2, 3, 4, 5].map((s) => setTimeout(() => neck.pluck(s), 700 + s * 90));

      cleanup = () => {
        strum.forEach(clearTimeout);
        window.removeEventListener("resize", resize);
        window.removeEventListener("keydown", keys);
        seen.disconnect();
        context.revert();
        neck.dispose();
        scene.current = null;
      };
    }

    start().catch((error) => {
      console.error(error);
      setFailed(true);
    });
    return () => {
      gone = true;
      tune.current.forEach(clearTimeout);
      cleanup();
    };
  }, []);

  const where = (event: React.PointerEvent) => {
    const box = canvas.current!.getBoundingClientRect();
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height] as const;
  };

  async function toggleSound() {
    tune.current.forEach(clearTimeout);
    if (sound) return soundOff();
    await soundOn();
    tune.current = TUNE.map(([s, fret], i) => setTimeout(() => scene.current?.press(s, fret), i < 32 ? i * 190 : 6080 + (i - 32) * 45));
  }

  return (
    <section className="hero" ref={section} id="top" aria-label="Introduction">
      <div className="hero-view">
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerMove={(e) => e.pointerType !== "touch" && scene.current?.point(...where(e))}
          onPointerLeave={() => scene.current?.leave()}
          onPointerDown={(e) => {
            tune.current.forEach(clearTimeout);
            scene.current?.tap(...where(e));
          }}
        />
        <h1 className={failed ? "hero-name" : "for-readers"}>{me.name}</h1>
        <div className="hero-intro">
          <p>{me.intro}</p>
          <button type="button" className="sound" aria-pressed={sound} onClick={toggleSound}>
            {sound ? "Turn sound off" : "Turn sound on"}
          </button>
          <p className="hint">Then run your cursor across the strings, or tap them.</p>
        </div>
      </div>
      <ol className="story">
        {story.map((stop) => (
          <li key={stop.title}>
            <div>
              <h2>{stop.title}</h2>
              <p>{stop.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
