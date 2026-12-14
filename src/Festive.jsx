// Corner garland (the right corner is this same drawing, mirrored by CSS)
export function Garland({ side }) {
  return (
    <svg className={"garland " + side} viewBox="0 0 110 70" aria-hidden="true">
      <path d="M-2,10 Q50,6 100,40" fill="none" stroke="#2f7d4f" strokeWidth="7" strokeLinecap="round" />
      <path d="M-2,10 Q50,6 100,40" fill="none" stroke="#5cb87c" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 5" />
      <path d="M3,8 Q7,30 4,56" fill="none" stroke="#2f7d4f" strokeWidth="5" strokeLinecap="round" />
      <circle cx="29" cy="15" r="5" fill="#d64545" />
      <circle cx="60" cy="23" r="4.5" fill="#e8b94a" />
      <circle cx="90" cy="38" r="4" fill="#d64545" />
      <circle cx="4" cy="60" r="4.5" fill="#e8b94a" />
      <circle cx="27.5" cy="13.5" r="1.3" fill="#fff" opacity="0.7" />
      <circle cx="58.7" cy="21.7" r="1.2" fill="#fff" opacity="0.7" />
    </svg>
  );
}

// Wreath that rings today's cell (the date number stays clear in the corner)
export function Wreath() {
  return (
    <svg className="wreath" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="40" fill="none" stroke="#2f7d4f" strokeWidth="9" strokeDasharray="6 3" strokeLinecap="round" />
      <circle cx="50" cy="50" r="40" fill="none" stroke="#5cb87c" strokeWidth="3" strokeDasharray="3 7" strokeLinecap="round" />
      <circle cx="84.6" cy="70" r="4" fill="#d64545" />
      <circle cx="10.6" cy="57" r="4" fill="#d64545" />
      <circle cx="30" cy="15.4" r="4" fill="#d64545" />
      <circle cx="75.7" cy="19.4" r="4" fill="#d64545" />
      <polygon points="50,90 38,83 38,97" fill="#d64545" />
      <polygon points="50,90 62,83 62,97" fill="#d64545" />
      <circle cx="50" cy="90" r="3.5" fill="#e8b94a" />
    </svg>
  );
}