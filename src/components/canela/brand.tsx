export function Marca({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M14 34C5 18 12 7 20 14l12 14 12-14c8-7 15 4 6 20"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 34c0 12 7 21 17 21s17-9 17-21"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="m27 39 5 4 5-4M32 43v5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="23" cy="33" r="1.7" fill="currentColor" />
      <circle cx="41" cy="33" r="1.7" fill="currentColor" />
    </svg>
  );
}
