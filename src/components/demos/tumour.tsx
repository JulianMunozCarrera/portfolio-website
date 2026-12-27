"use client";

import Image from "next/image";
import { useState } from "react";

const VIEWS = [
  { id: "scan", name: "The scan", note: "One slice of a real MRI. The bright spots are where the tumour is." },
  { id: "expert", name: "The expert", note: "What a medical expert drew. Yellow is active tumour, purple is swelling around it." },
  { id: "model", name: "My model", note: "What my model drew. It had never seen this patient. It missed the thin strip at the top right of the yellow." },
];

// Average overlap with the expert on the 35 test scans, from results/metrics_test.md
const SCORES = [
  { name: "Whole tumour", dice: 0.87 },
  { name: "Tumour core", dice: 0.748 },
  { name: "Active tumour", dice: 0.781 },
];

export function TumourDemo() {
  const [view, setView] = useState(2);
  return (
    <div className="tumour-demo">
      <div className="scan">
        <Image src="/scans/scan.webp" width={598} height={748} alt={`Brain MRI. ${VIEWS[view].note}`} unoptimized />
        <Image src="/scans/expert.webp" width={598} height={748} alt="" unoptimized className={view === 1 ? "shown" : ""} />
        <Image src="/scans/model.webp" width={598} height={748} alt="" unoptimized className={view === 2 ? "shown" : ""} />
      </div>
      <div className="scan-side">
        <div className="switch" role="group" aria-label="What to show on the scan">
          {VIEWS.map((v, i) => (
            <button key={v.id} type="button" aria-pressed={view === i} onClick={() => setView(i)}>{v.name}</button>
          ))}
        </div>
        <p className="scan-note" aria-live="polite">{VIEWS[view].note}</p>
        <dl>
          {SCORES.map((s) => (
            <div key={s.name}>
              <dt>{s.name}</dt>
              <dd>{s.dice.toFixed(2)}</dd>
              <span aria-hidden="true"><i style={{ width: `${s.dice * 100}%` }} /></span>
            </div>
          ))}
        </dl>
        <p className="note">
          Average overlap with the expert on 35 test scans, where 1 is a perfect match. This scan is one of the best ones. Data from BraTS 2024.
        </p>
      </div>
    </div>
  );
}
