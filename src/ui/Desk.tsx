export function DeskScene() {
  return (
    <svg className="scene" viewBox="0 0 360 168" role="img" aria-label="מחברת, עיפרון ומנורה">
      <ellipse cx="180" cy="150" rx="150" ry="14" fill="#efd7b0" />
      <ellipse cx="78" cy="146" rx="54" ry="12" fill="#f6d48a" opacity="0.85" />
      <path d="M58 118h40l10 18H48z" fill="#f0b429" />
      <rect x="74" y="70" width="8" height="48" rx="4" fill="#c4563a" />
      <path d="M46 74h72l-10 30H56z" fill="#f6c453" />
      <ellipse cx="82" cy="64" rx="16" ry="7" fill="#ffe7a8" />
      <g transform="translate(118,28)">
        <rect x="10" y="12" width="156" height="108" rx="10" fill="#e7d3b0" />
        <rect x="0" y="4" width="156" height="110" rx="12" fill="#fffdf8" stroke="#e4d2b8" strokeWidth="3" />
        <path d="M132 4h24v26l-24-10z" fill="#f4e4c8" />
        <path d="M18 40h108M18 58h100M18 76h92M18 94h80" stroke="#f0cfc4" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g transform="translate(268,86) rotate(-32)">
        <rect x="0" y="0" width="78" height="16" rx="4" fill="#f2c14e" />
        <rect x="0" y="0" width="18" height="16" rx="3" fill="#e07a5f" />
        <path d="M78 0l18 8-18 8z" fill="#f6e4c8" />
        <path d="M90 5l6 3-6 3z" fill="#3d342c" />
      </g>
    </svg>
  );
}
