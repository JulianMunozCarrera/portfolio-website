import { StrumDemo } from "./demos/strum";
import { bands, me, method, skills, volunteering, work } from "@/config/portfolio";

export function Method() {
  return (
    <section id="how" className="how" aria-labelledby="how-title">
      <h2 id="how-title">{method.title}</h2>
      <div className="how-text">
        <p>{method.text}</p>
        <p>{method.ask}</p>
      </div>
      <div className="questions">
        {method.questions.map(({ q, a }) => (
          <details key={q} name="why">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Music() {
  return (
    <section id="music" className="music" aria-labelledby="music-title">
      <h2 id="music-title">I am usually holding a guitar</h2>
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
      <h2 id="work-title">Where I have worked</h2>
      <ol>
        {work.map((job) => (
          <li key={job.place}>
            <div>
              <h3>{job.place}</h3>
              <p>{job.role}</p>
            </div>
            <p className="when">{job.when}</p>
            <p>{job.text}</p>
          </li>
        ))}
      </ol>
      <div className="lists">
        <div>
          <h2>What I use</h2>
          <dl>
            {skills.map((s) => (
              <div key={s.name}>
                <dt>{s.name}</dt>
                <dd>{s.list}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2>Where I help out</h2>
          <dl>
            {volunteering.map((v) => (
              <div key={v.place}>
                <dt>{v.place}</dt>
                <dd>{v.text}</dd>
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
      <h2>I want to make a real difference. Let&rsquo;s talk.</h2>
      <p>I am looking for a software or machine learning internship for summer 2027. I am based in Ottawa.</p>
      <a className="email" href={`mailto:${me.email}`}>{me.email}</a>
      <ul className="find-me">
        <li><a href={me.linkedin}><span>LinkedIn</span> julianmunozcarrera</a></li>
        <li><a href={me.github}><span>GitHub</span> JulianMunozCarrera</a></li>
      </ul>
      <p><a href="#top">Back to the strings</a></p>
    </footer>
  );
}
