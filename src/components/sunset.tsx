// The last picture on the page: the same neck and mountains, with the sun going down
const strings = [-5, -3, -1, 1, 3, 5];

export function Sunset() {
  return (
    <div className="sunset" aria-hidden="true">
      <svg viewBox="0 0 1600 620" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="dusk" gradientUnits="userSpaceOnUse" cx="800" cy="330" r="760" gradientTransform="matrix(1 0 0 .5 0 165)">
            <stop offset="0" stopColor="#ffb52e" />
            <stop offset=".22" stopColor="#e2591a" />
            <stop offset=".55" stopColor="#6e1418" />
            <stop offset="1" stopColor="#1a0710" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#8a2a14" />
            <stop offset=".3" stopColor="#32101a" />
            <stop offset="1" stopColor="#1a0710" />
          </linearGradient>
          <linearGradient id="wood" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#e2591a" />
            <stop offset=".22" stopColor="#4c1815" />
            <stop offset="1" stopColor="#240c0e" />
          </linearGradient>
        </defs>
        <rect className="dusk" width="1600" height="360" fill="url(#dusk)" />
        <circle className="last-sun" cx="800" cy="262" r="46" fill="#ffe9c4" />
        <path d="M0 262q120-44 230-12t200-26 190 40 170 22 190-30 210-20 190 26 220-22V350H0Z" fill="#5a1318" />
        <path d="M0 300q150-52 300-8t260 10 220 22 230-20 260-30 330 14V350H0Z" fill="#2a0a14" />
        <rect y="340" width="1600" height="280" fill="url(#sea)" />
        <path d="M796 340h8L1130 620H470Z" fill="url(#wood)" />
        {[362, 396, 452, 545].map((y) => {
          const half = 4 + ((y - 340) / 280) * 326;
          return <rect key={y} x={800 - half} y={y} width={half * 2} height={2 + (y - 340) / 45} fill="#c98a52" />;
        })}
        {strings.map((s) => (
          <path key={s} d={`M${800 + s * 0.6} 340L${800 + s * 50} 620`} stroke={s < 0 ? "#d8a066" : "#eadfce"} strokeWidth={2.6 - (s + 5) * 0.12} />
        ))}
      </svg>
    </div>
  );
}
