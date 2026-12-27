"use client";

import { useState } from "react";

// Real sentences from the Loblaw annual reports, found by the project
export function RedlineDemo() {
  const [year, setYear] = useState(2024);
  const later = year === 2025;
  return (
    <div className="redline-demo">
      <blockquote className={later ? "later" : ""}>
        <p>
          The Settlement Agreement <del>is subject to the approval of the courts.</del>
          {later && <ins>was approved by the Ontario Superior Court in May 2025 and the Quebec Superior Court in July 2025.</ins>}
        </p>
      </blockquote>
      <div className="controls">
        <div className="switch" role="group" aria-label="Report year">
          {[2024, 2025].map((y) => (
            <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>
          ))}
        </div>
        <p>Page {later ? 67 : 65} of the Loblaw report</p>
      </div>
    </div>
  );
}
