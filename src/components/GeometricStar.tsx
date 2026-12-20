export function GeometricStar({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="22"
        y="22"
        width="76"
        height="76"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="22"
        y="22"
        width="76"
        height="76"
        transform="rotate(45 60 60)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="60" cy="60" r="14" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
