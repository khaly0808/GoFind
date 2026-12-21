export default function HeroArt() {
  return (
    <svg
      viewBox="0 0 520 420"
      role="img"
      aria-label="Freelancers, Career Seekers and employers connected on GoFind"
      className="gf-hero-art"
    >
      <defs>
        <linearGradient id="gfBlue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#214BE8" />
          <stop offset="1" stopColor="#0034FB" />
        </linearGradient>
      </defs>

      {/* soft background shape */}
      <circle cx="270" cy="210" r="190" fill="#EAF0FF" />
      <circle cx="270" cy="210" r="130" fill="#DCE6FF" />

      {/* connection lines */}
      <g stroke="#214BE8" strokeWidth="2" strokeDasharray="6 6" opacity="0.5" fill="none">
        <path d="M150 120 Q 220 170 270 210" />
        <path d="M400 110 Q 340 160 270 210" />
        <path d="M150 320 Q 220 270 270 210" />
        <path d="M410 310 Q 340 270 270 210" />
      </g>

      {/* centre badge */}
      <circle cx="270" cy="210" r="46" fill="url(#gfBlue)" />
      <path
        d="M252 214 l14 14 l26 -30"
        fill="none"
        stroke="#fff"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* freelancer profile card */}
      <g>
        <rect x="40" y="70" width="190" height="96" rx="14" fill="#fff" stroke="#DCE6FF" />
        <circle cx="76" cy="108" r="20" fill="url(#gfBlue)" />
        <rect x="106" y="94" width="96" height="9" rx="4.5" fill="#14213D" />
        <rect x="106" y="112" width="68" height="8" rx="4" fill="#94A3B8" />
        <rect x="60" y="138" width="54" height="16" rx="8" fill="#EAF0FF" />
        <rect x="120" y="138" width="54" height="16" rx="8" fill="#EAF0FF" />
        <text x="87" y="150" fontSize="9" textAnchor="middle" fill="#214BE8" fontFamily="sans-serif">Design</text>
        <text x="147" y="150" fontSize="9" textAnchor="middle" fill="#214BE8" fontFamily="sans-serif">Writing</text>
      </g>

      {/* job card */}
      <g>
        <rect x="300" y="60" width="190" height="104" rx="14" fill="#fff" stroke="#DCE6FF" />
        <rect x="320" y="80" width="40" height="40" rx="10" fill="#EAF0FF" />
        <rect x="330" y="92" width="20" height="16" rx="3" fill="#214BE8" />
        <rect x="372" y="84" width="96" height="9" rx="4.5" fill="#14213D" />
        <rect x="372" y="102" width="70" height="8" rx="4" fill="#94A3B8" />
        <rect x="320" y="134" width="74" height="18" rx="9" fill="url(#gfBlue)" />
        <text x="357" y="147" fontSize="9" textAnchor="middle" fill="#fff" fontFamily="sans-serif">Internship</text>
      </g>

      {/* client card */}
      <g>
        <rect x="40" y="262" width="190" height="96" rx="14" fill="#fff" stroke="#DCE6FF" />
        <rect x="60" y="282" width="120" height="9" rx="4.5" fill="#14213D" />
        <rect x="60" y="300" width="150" height="8" rx="4" fill="#94A3B8" />
        <rect x="60" y="316" width="110" height="8" rx="4" fill="#CBD5E1" />
        <rect x="60" y="334" width="62" height="16" rx="8" fill="#EAF0FF" />
        <text x="91" y="345.5" fontSize="9" textAnchor="middle" fill="#214BE8" fontFamily="sans-serif">New project</text>
      </g>

      {/* applicants card */}
      <g>
        <rect x="310" y="256" width="180" height="100" rx="14" fill="#fff" stroke="#DCE6FF" />
        <circle cx="342" cy="288" r="14" fill="#214BE8" />
        <circle cx="372" cy="288" r="14" fill="#0034FB" opacity="0.75" />
        <circle cx="402" cy="288" r="14" fill="#94A3B8" />
        <rect x="330" y="316" width="130" height="9" rx="4.5" fill="#14213D" />
        <rect x="330" y="334" width="90" height="8" rx="4" fill="#94A3B8" />
      </g>
    </svg>
  );
}