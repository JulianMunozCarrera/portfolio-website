import { me } from "@/config/portfolio";

export function Nav() {
  return (
    <header className="nav">
      <nav aria-label="Main">
        <a href="#projects">Projects</a>
        <a href="#music">Music</a>
        <a href="#work">Work</a>
        <a href={me.github}>GitHub</a>
        <a href={me.linkedin}>LinkedIn</a>
      </nav>
    </header>
  );
}
