export default function GlobeFallback() {
  return (
    <svg
      className="globe-fallback"
      viewBox="0 0 760 760"
      role="img"
      aria-label="Illustrative 2D Earth with orbital connection lines"
    >
      <defs>
        <radialGradient id="ocean" cx="34%" cy="28%" r="76%">
          <stop offset="0" stopColor="#2b7790" />
          <stop offset=".56" stopColor="#124462" />
          <stop offset="1" stopColor="#061326" />
        </radialGradient>
        <radialGradient id="atmosphere">
          <stop offset=".7" stopColor="#41b9ff" stopOpacity=".12" />
          <stop offset=".88" stopColor="#47c8ff" stopOpacity=".15" />
          <stop offset="1" stopColor="#47c8ff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="earthClip">
          <circle cx="380" cy="380" r="218" />
        </clipPath>
        <filter id="softGlow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="9" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ellipse
        cx="380"
        cy="380"
        rx="340"
        ry="112"
        fill="none"
        stroke="#78d8ff"
        strokeOpacity=".24"
        strokeWidth="1"
        transform="rotate(-18 380 380)"
      />
      <circle cx="380" cy="380" r="256" fill="url(#atmosphere)" />
      <circle
        cx="380"
        cy="380"
        r="218"
        fill="url(#ocean)"
        stroke="#93e1ff"
        strokeOpacity=".62"
        strokeWidth="2"
      />
      <g clipPath="url(#earthClip)" fill="none" stroke="#77c9d4" strokeOpacity=".24">
        <ellipse cx="380" cy="380" rx="100" ry="218" />
        <ellipse cx="380" cy="380" rx="178" ry="218" />
        <ellipse cx="380" cy="380" rx="218" ry="78" />
        <ellipse cx="380" cy="380" rx="218" ry="150" />
        <path d="M162 380h436" />
        <path d="M180 285h400M180 475h400" />
      </g>
      <g
        clipPath="url(#earthClip)"
        fill="#76aa91"
        fillOpacity=".86"
        stroke="#b8dbb5"
        strokeOpacity=".48"
      >
        <path d="m187 269 30-45 54-12 39-35 47 17 12 33-27 21 18 32-31 31-4 44-31 20-20 42-38-16-13-41-34-21 7-35-32-14z" />
        <path d="m300 410 42 13 27 42-9 53-23 42-13 67-28 37-21-46 6-51-23-50 13-57z" />
        <path d="m420 278 46-26 30 14 11 35-27 24-37-4-29-21z" />
        <path d="m442 329 43-22 60 15 30 38-18 50-37 47-31 62-35 21-26-40-4-53-24-49 14-50z" />
        <path d="m451 263 28-37 54 7 28-27 69 14 49 34-31 43-47-9-24 32-43-13-33 20-29-28-33 4-20-20z" />
        <path d="m568 489 48-15 44 21-8 43-42 26-41-18-22-33z" />
        <path d="m235 206 30-25 46 8-11 38-38 15-29-14z" />
      </g>
      <g fill="none" stroke="#80e9ff" strokeOpacity=".5">
        <path d="M386 122c91-45 189-41 261 11" strokeDasharray="3 8" />
        <path d="M585 208c34 58 45 113 40 165" strokeDasharray="2 7" />
        <path d="M183 529c-18-54-17-111 2-161" strokeDasharray="2 8" />
      </g>
      <g filter="url(#softGlow)">
        <circle cx="298" cy="308" r="4" fill="#c6fff7" />
        <circle cx="449" cy="351" r="4" fill="#c6fff7" />
        <circle cx="361" cy="474" r="4" fill="#c6fff7" />
        <circle cx="600" cy="168" r="5" fill="#f3ffff" />
      </g>
    </svg>
  );
}
