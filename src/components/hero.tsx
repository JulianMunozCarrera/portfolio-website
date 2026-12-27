"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { me, story } from "@/config/portfolio";
import { isWaiting, watchMusic, watchNotes } from "@/lib/music";
import { loadStrings, playString, soundOn } from "@/lib/strings";
import type { NeckScene } from "@/three/neck-scene";

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<NeckScene | null>(null);
  const waiting = useSyncExternalStore(watchMusic, isWaiting, () => false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const box = section.current!;
    const view = canvas.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false;
    document.documentElement.dataset.glide = "on";
    let cleanup = () => {};

    async function start() {
      const font = getComputedStyle(document.body).fontFamily.split(",")[0];
      const [{ createNeckScene }] = await Promise.all([import("@/three/neck-scene"), document.fonts.load(`900 100px ${font}`).catch(() => [])]);
      if (gone) return;
      const neck = createNeckScene({ canvas: view, name: me.name, font, still, onPluck: (s) => playString(s, 0) });
      scene.current = neck;
      neck.resize();
      view.dataset.ready = "true";
      loadStrings().catch(console.error);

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
        // Fade each story in, then out
        gsap.utils.toArray<HTMLElement>(".story li").forEach((stop, i, all) => {
          const text = stop.firstElementChild;
          gsap.fromTo(text, { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { trigger: stop, start: "top 42%", end: "top 14%", scrub: true } });
          if (i < all.length - 1) {
            gsap.fromTo(text, { autoAlpha: 1 }, { autoAlpha: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: stop, start: "top -8%", end: "top -24%", scrub: true } });
          }
        });
      }, box);

      const seen = new IntersectionObserver(([entry]) => {
        neck.setRunning(entry.isIntersecting);
      });
      seen.observe(view);
      const resize = () => neck.resize();
      const keys = (event: KeyboardEvent) => {
        const string = Number(event.key) - 1;
        if (string >= 0 && string < 6 && box.getBoundingClientRect().bottom > 0) neck.pluck(string);
      };
      window.addEventListener("resize", resize);
      window.addEventListener("keydown", keys);
      // Strum once so people see the strings move
      const strum = still ? [] : [0, 1, 2, 3, 4, 5].map((s) => setTimeout(() => neck.pluck(s), 2300 + s * 90));

      const quiet = watchNotes((string) => neck.sway(string));

      cleanup = () => {
        quiet();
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
      cleanup();
    };
  }, []);

  const where = (event: React.PointerEvent) => {
    const box = canvas.current!.getBoundingClientRect();
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height] as const;
  };

  return (
    <section className="hero" ref={section} id="top" aria-label="Introduction">
      <div className="hero-view">
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerMove={(e) => e.pointerType !== "touch" && scene.current?.point(...where(e))}
          onPointerLeave={() => scene.current?.leave()}
          onPointerDown={(e) => {
            const spot = where(e);
            void soundOn().then(() => scene.current?.tap(...spot));
          }}
        />
        <h1 className={failed ? "hero-name" : "for-readers"}>{me.name}</h1>
        <div className="hero-intro">
          <p>{me.intro}</p>
          <p className="looking">{me.looking}</p>
          <p className="hint">{waiting ? "Click or tap anywhere for the music. You can play the strings too." : "You can play the strings too."}</p>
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
