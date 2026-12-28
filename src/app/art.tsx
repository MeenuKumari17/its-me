export function Alien() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="alien">
      <path
        fill="var(--accent)"
        d="M6 2h4v4H6zm16 0h4v4h-4zM10 6h12v3h5v4h3v13h-4v-5h-3v5h-4v-3h-6v3H9v-5H6v5H2V13h3V9h5zM5 26h4v4H5zm18 0h4v4h-4z"
      />
      <path fill="var(--ink)" d="M9 12h4v6H9zm10 0h4v6h-4z" />
    </svg>
  );
}

export function Burst({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="currentColor"
      aria-hidden="true"
    >
      {[0, 30, 60, 90, 120, 150].map((angle) => (
        <rect
          key={angle}
          x="43"
          width="14"
          height="100"
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
    </svg>
  );
}

export function Underline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 124 14"
      preserveAspectRatio="none"
      className="underline"
    >
      <path
        fill="currentColor"
        d="M1 9C20 2 86-2 117 2q12 2 2 5C88 5 41 8 5 13Q1 13 1 9Z"
      />
    </svg>
  );
}

export function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 46 54"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M23 0C26 19 30 24 46 27C30 30 26 34 23 54C20 34 16 30 0 27C16 24 20 19 23 0" />
    </svg>
  );
}

export function Rays({ className = "rays" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 38" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M35 23C33 19 27 4 28 2q3-4 6 1l4 18q0 5-3 2M25 27C19 24 5 14 6 11q1-5 7-1l15 14q1 4-3 3M21 34C16 36 2 37 1 34q-2-4 4-4l16 1q4 1 0 3"
      />
    </svg>
  );
}
