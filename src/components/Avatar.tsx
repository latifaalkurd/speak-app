// "زقزوق" — the cartoon character (a Palestine sunbird). Animates when talking (talk) or listening (listen).
export default function Avatar({ mode, small }: { mode?: "talk" | "listen" | null; small?: boolean }) {
  return (
    <div className={`stage${small ? " small" : ""}${mode ? " " + mode : ""}`}>
      <svg className="av" viewBox="0 0 200 220" aria-hidden="true">
        <g className="head">
          <path d="M58 196c-6 10-8 18-4 22h30zM142 196c6 10 8 18 4 22h-30z" fill="#f08a24"/>
          <ellipse cx="100" cy="128" rx="70" ry="80" fill="#2f3a8f"/>
          <path d="M48 150q52 30 104 0" stroke="#2bb3c0" strokeWidth="8" fill="none" opacity=".7"/>
          <ellipse cx="100" cy="150" rx="46" ry="52" fill="#6f6fd0"/>
          <path d="M36 130q-26 10-22 46q18-6 30-28z" fill="#2b2b7a"/>
          <path d="M164 130q26 10 22 46q-18-6-30-28z" fill="#2b2b7a"/>
          <path d="M80 54q8-30 22-34q-2 18 6 30z" fill="#ff6b4a"/>
          <path d="M98 52q14-26 30-26q-8 16 0 30z" fill="#4cc38a"/>
          <circle cx="76" cy="106" r="18" fill="#fff"/>
          <circle cx="124" cy="106" r="18" fill="#fff"/>
          <ellipse cx="76" cy="106" rx="8" ry="10" fill="#2a1d12"/>
          <ellipse cx="124" cy="106" rx="8" ry="10" fill="#2a1d12"/>
          <circle cx="79" cy="102" r="3" fill="#fff"/>
          <circle cx="127" cy="102" r="3" fill="#fff"/>
          <rect className="lid" x="66" y="94" width="20" height="22" rx="10" fill="#fff"/>
          <rect className="lid" x="114" y="94" width="20" height="22" rx="10" fill="#fff"/>
          <path d="M66 82q10-7 20 0M114 82q10-7 20 0" stroke="#2b2b7a" strokeWidth="4" fill="none" strokeLinecap="round"/>
          <path d="M93 116q7-4 14 0q26 8 46 30q-24-14-46-18q-12-2-14-12z" fill="#2a1d12"/>
          <path className="mouth" d="M90 136h20q0 12-10 12t-10-12z" fill="#7a1f1f"/>
          <circle cx="62" cy="134" r="8" fill="#ff8f7a" opacity=".55"/>
          <circle cx="138" cy="134" r="8" fill="#ff8f7a" opacity=".55"/>
          <path className="ear" d="M178 92q8 12 0 24M186 84q14 20 0 40" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round"/>
        </g>
      </svg>
    </div>
  );
}
