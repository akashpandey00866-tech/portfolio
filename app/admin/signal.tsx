export function Signal() {
  return (
    <svg className="studio-signal" viewBox="0 0 440 340" aria-hidden="true">
      <defs>
        <linearGradient id="flare" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#ff5411" />
          <stop offset=".4" stopColor="#ffe4bd" />
          <stop offset=".7" stopColor="#ff550f" />
          <stop offset="1" stopColor="#5b1b09" />
        </linearGradient>
      </defs>
      <g
        fill="none"
        stroke="url(#flare)"
        transform="translate(224 168) rotate(-26)"
      >
        {[165, 188, 210].map((r) => (
          <circle
            key={r}
            r={r}
            strokeDasharray={r === 188 ? "1 5" : "none"}
            opacity=".26"
          />
        ))}
        {Array.from({ length: 56 }, (_, i) => (
          <ellipse
            key={i}
            rx="149"
            ry="68"
            transform={
              "rotate(" + i * 3.2 + ") translate(0 " + (i - 28) * 0.95 + ")"
            }
            strokeWidth=".85"
            opacity=".79"
          />
        ))}
        <circle cx="165" r="4" fill="#ff702e" />
        <circle cx="-188" r="3" fill="#fff" />
      </g>
    </svg>
  );
}
