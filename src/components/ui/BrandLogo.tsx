export function BrandLogo() {
  return (
    <div className="top-nav__brand">
      <svg
        className="brand-mark"
        viewBox="0 0 32 32"
        width="28"
        height="28"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="4"
          fill="var(--chrome-bar-bg)"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
        />
        {/* Signal connections */}
        <path
          d="M9 23L16 16L23 9"
          stroke="var(--accent-blue)"
          strokeWidth="1.8"
          strokeLinecap="square"
        />
        <path
          d="M9 9L16 16L23 23"
          stroke="var(--chrome-bar-muted)"
          strokeOpacity="0.45"
          strokeWidth="1.35"
          strokeLinecap="square"
        />
        <path
          d="M9 16H23"
          stroke="var(--chrome-bar-muted)"
          strokeOpacity="0.25"
          strokeWidth="1.15"
        />
        {/* 3x3 Swiss Node Grid */}
        <circle cx="9" cy="9" r="2" fill="var(--chrome-bar-ink)" />
        <circle cx="16" cy="9" r="1.5" fill="var(--chrome-bar-muted)" fillOpacity="0.55" />
        <rect x="20.6" y="6.6" width="4.8" height="4.8" rx="1" fill="var(--accent-red)" />

        <circle cx="9" cy="16" r="1.5" fill="var(--chrome-bar-muted)" fillOpacity="0.55" />
        <circle cx="16" cy="16" r="2.3" fill="var(--accent-blue)" />
        <circle cx="23" cy="16" r="1.5" fill="var(--chrome-bar-muted)" fillOpacity="0.55" />

        <circle cx="9" cy="23" r="2" fill="var(--chrome-bar-ink)" />
        <circle cx="16" cy="23" r="1.5" fill="var(--chrome-bar-muted)" fillOpacity="0.55" />
        <circle cx="23" cy="23" r="1.8" fill="var(--chrome-bar-muted)" />
      </svg>
      <span className="top-nav__title">
        <span className="brand-title__ai">AI</span> Visuals
      </span>
    </div>
  );
}
