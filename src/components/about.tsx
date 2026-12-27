import { StrumDemo } from "./demos/strum";
import { Sunset } from "./sunset";
import { SyntaxFade } from "./syntax";
import { bands, clubs, goal, languages, me, method, school, skills, volunteering, work } from "@/config/portfolio";

export function Method() {
  return (
    <section id="how" className="how" aria-labelledby="how-title">
      <h2 id="how-title">{method.title}</h2>
      <div className="how-text">
        <p>{method.text}</p>
      </div>
      <SyntaxFade />
    </section>
  );
}

export function Music() {
  return (
    <section id="music" className="music" aria-labelledby="music-title">
      <h2 id="music-title">I play in two bands</h2>
      <StrumDemo />
      <ul>
        {bands.map((band) => (
          <li key={band.name}>
            <h3>{band.name}</h3>
            <p className="part">{band.part}</p>
            <p>{band.text}</p>
            {band.instagram && <a href={band.instagram}>See {band.name} on Instagram</a>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <h2 id="work-title">{goal.title}</h2>
      <p className="goal">{goal.text}</p>
      <ol>
        {work.map((job) => (
          <li key={job.place}>
            <div>
              <h3>{job.place}</h3>
              <p>{job.role}</p>
            </div>
            <p className="when">{job.when}</p>
            {job.text && <p>{job.text}</p>}
          </li>
        ))}
      </ol>
      <div className="skills">
        <h2>What I use</h2>
        <dl className="languages">
          {languages.map((l) => (
            <div key={l.name}>
              <dt>{l.name}</dt>
              <dd>{l.used}</dd>
            </div>
          ))}
        </dl>
        <dl className="tools">
          {skills.map((s) => (
            <div key={s.name}>
              <dt>{s.name}</dt>
              <dd>{s.list}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="lists">
        <div>
          <h2>School</h2>
          <dl>
            {school.map((s) => (
              <div key={s.name}>
                <dt>{s.name}</dt>
                <dd>{s.list}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2>Volunteering</h2>
          <dl>
            {volunteering.map((v) => (
              <div key={v.place}>
                <dt>{v.place}</dt>
                <dd>{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2>Clubs</h2>
          <dl>
            {clubs.map((c) => (
              <div key={c.place}>
                <dt>{c.place}</dt>
                <dd>{c.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <footer id="contact" className="contact">
      <h2>I am free for summer 2027</h2>
      <p>I am looking for a software or machine learning internship. I live in Ottawa, and email is the best way to reach me.</p>
      <a className="email" href={`mailto:${me.email}`}>{me.email}</a>
      <ul className="find-me">
        <li><a href={me.linkedin}><span>LinkedIn</span> julianmunozcarrera</a></li>
        <li><a href={me.github}><span>GitHub</span> JulianMunozCarrera</a></li>
      </ul>
      <p><a href="#top">Back to the top</a></p>
      <p className="credit">
        The music is the prelude from Bach&rsquo;s first Cello Suite, arranged for guitar and played by the computer with{" "}
        <a href="https://github.com/nbrosowsky/tonejs-instruments">recorded guitar notes</a> (CC BY 3.0).
      </p>
      <Sunset />
    </footer>
  );
}
