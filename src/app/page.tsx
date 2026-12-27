import { Contact, Method, Music, Work } from "@/components/about";
import { Hero } from "@/components/hero";
import { MusicButton } from "@/components/music-button";
import { Nav } from "@/components/nav";
import { Projects } from "@/components/projects";

export default function Home() {
  return (
    <>
      <a className="skip" href="#projects">Skip to the projects</a>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <Method />
        <Music />
        <Work />
      </main>
      <Contact />
      <MusicButton />
    </>
  );
}
