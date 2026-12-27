import type { ReactNode } from "react";
import { coming, me } from "@/config/portfolio";
import { AveragingDemo } from "./demos/averaging";
import { EnergyDemo } from "./demos/energy";
import { GhostDemo } from "./demos/ghost-xi";
import { RedlineDemo } from "./demos/redline";
import { RubatoDemo } from "./demos/rubato";
import { StroopDemo } from "./demos/stroop";
import { TumourDemo } from "./demos/tumour";
import { WheelsInDemo } from "./demos/wheels-in";

interface ProjectProps {
  id: string;
  name: string;
  line: string;
  stack: string;
  repo: string;
  demo?: string;
  children: ReactNode;
  play: ReactNode;
}

function Project({ id, name, line, stack, repo, demo, children, play }: ProjectProps) {
  return (
    <article className={`project ${id}`} id={id}>
      <div className="project-text">
        <h3>{name}</h3>
        <p className="line">{line}</p>
        {children}
        <p className="stack">{stack}</p>
        <p className="links">
          {demo && <a href={demo}>Open the full demo<span className="for-readers"> of {name}</span></a>}
          <a href={`${me.github}/${repo}`}>Read the code<span className="for-readers"> of {name}</span></a>
        </p>
      </div>
      <div className="project-play">{play}</div>
    </article>
  );
}

const pages = "https://julianmunozcarrera.github.io";

// Also used on its own page
export function RubatoProject() {
  return (
    <Project
      id="rubato" name="Rubato" repo="Rubato" play={<RubatoDemo />}
      line="You play guitar. The drums and bass follow you."
      stack="Python, PyTorch, ONNX Runtime, real time audio, Node.js, PostgreSQL"
    >
      <p>
        My favourite one, and the one I work on the most. It listens to a guitar, finds the tempo and chords, and plays along live. It has
        11.6 milliseconds to answer each time, so it cannot wait to hear the chord. It has to guess what comes next.
      </p>
    </Project>
  );
}

export function Projects() {
  return (
    <section id="projects" className="projects" aria-labelledby="projects-title">
      <div className="projects-head">
        <h2 id="projects-title">Things I built. Try them.</h2>
        <p>These run on this page, with real code or real results from each repo.</p>
      </div>

      <RubatoProject />

      <Project
        id="wheels-in" name="Wheels In" repo="wheels-in" demo={`${pages}/wheels-in/`} play={<WheelsInDemo />}
        line="One live schedule for every operating room."
        stack="TypeScript, React, Next.js, Fastify, PostgreSQL, Redis, WebSockets, Docker"
      >
        <p>
          It never double books a room, even when two people drag into the same slot at the same moment. When an
          emergency comes in, a planner tries every room and picks the one that delays everyone else the least.
        </p>
      </Project>

      <Project
        id="ghost-xi" name="Ghost XI" repo="ghost-xi" demo={`${pages}/ghost-xi/`} play={<GhostDemo />}
        line="When a team concedes, where should the defenders have been?"
        stack="Python, PyTorch, a 102,082 parameter transformer, JavaScript"
      >
        <p>
          I am from Ecuador and I love football, so I wanted to build something for it. The model watched 23 pro matches and learned where defenders usually
          stand. Guessing 5 seconds ahead it misses by 3.5 metres. The best simple rule misses by 8.1.
        </p>
      </Project>

      <Project
        id="tumour" name="Brain tumour segmentation" repo="brain-tumor-segmentation" play={<TumourDemo />}
        line="It outlines brain tumours on MRI scans."
        stack="Python, PyTorch, U-Net, ResNet34, NiBabel"
      >
        <p>
          Doctors often trace tumours by hand, slice by slice. I trained a <span className="keep">U-Net</span> to do it, using 271 scans from 118 patients. I split them by
          patient, so it was only tested on people it had never seen.
        </p>
      </Project>

      <Project
        id="energy" name="Ontario energy risk" repo="ontario-energy-risk-model" demo={`${pages}/ontario-energy-risk-model/`} play={<EnergyDemo />}
        line="Tomorrow's power demand, and how wrong it could be."
        stack="Python, SQL, Databricks, MLflow, scikit-learn"
      >
        <p>
          I worked in IT at Brookfield Renewable, but I was always interested in the teams that decide when to make power. In 2025, 78% of hours landed inside the range. The goal
          was 80%. It was 2.8% off on average, using the real temperatures.
        </p>
      </Project>

      <Project
        id="deal-risk" name="Deal Risk Reader" repo="deal-risk-reader" demo={`${pages}/deal-risk-reader/`} play={<RedlineDemo />}
        line="What did the company change in its report since last year?"
        stack="TypeScript, React, Python, FastAPI, Azure OpenAI, Azure AI Search"
      >
        <p>
          It lines up two annual reports and shows what is new, gone or reworded, with the page for each one. If the AI quotes something that
          is not really on that page, the answer gets thrown out.
        </p>
      </Project>

      <div className="small-projects">
        <Project
          id="neurofocus" name="NeuroFocus Lab" repo="neurofocus-lab" play={<StroopDemo />}
          line="A classic attention test that learns from your mistakes." stack="Python, Streamlit, scikit-learn"
        >{null}</Project>
        <Project
          id="erp" name="ERP Simulator" repo="erp-simulator" play={<AveragingDemo />}
          line="How researchers pull a brain signal out of noise." stack="Python, NumPy"
        >{null}</Project>
      </div>

      <div className="coming">
        <h2>More coming</h2>
        <ul>
          {coming.map((c) => (
            <li key={c.name}>
              <h3>{c.name}</h3>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
