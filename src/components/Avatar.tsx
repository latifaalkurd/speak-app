// "نور" — the cartoon character. Animates when talking (talk) or listening (listen).
export default function Avatar({ mode, small }: { mode?: "talk" | "listen" | null; small?: boolean }) {
  return (
    <div className={`stage${small ? " small" : ""}${mode ? " " + mode : ""}`}>
      <svg className="av" viewBox="0 0 200 220" aria-hidden="true">
        <g className="head">
          <path d="M40 210c6-38 32-52 60-52s54 14 60 52z" fill="#ff6b4a" />
          <path d="M88 160h24v14a12 12 0 0 1-24 0z" fill="#e0a47a" />
          <circle cx="100" cy="100" r="62" fill="#f2bb8f" />
          <circle cx="38" cy="104" r="11" fill="#f2bb8f" />
          <circle cx="162" cy="104" r="11" fill="#f2bb8f" />
          <path d="M38 96c-4-46 26-66 62-66s68 18 62 66c-10-22-30-30-48-30-8 10-30 16-48 14-12 2-22 8-28 16z" fill="#3b2416" />
          <ellipse cx="78" cy="98" rx="8" ry="10" fill="#2a1d12" />
          <ellipse cx="122" cy="98" rx="8" ry="10" fill="#2a1d12" />
          <circle cx="81" cy="94" r="3" fill="#fff" />
          <circle cx="125" cy="94" r="3" fill="#fff" />
          <rect className="lid" x="68" y="86" width="20" height="22" rx="10" fill="#f2bb8f" />
          <rect className="lid" x="112" y="86" width="20" height="22" rx="10" fill="#f2bb8f" />
          <path d="M68 80q10-7 20 0M112 80q10-7 20 0" stroke="#3b2416" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="64" cy="122" r="9" fill="#ff8f7a" opacity=".55" />
          <circle cx="136" cy="122" r="9" fill="#ff8f7a" opacity=".55" />
          <ellipse className="mouth" cx="100" cy="142" rx="15" ry="11" fill="#7a1f1f" />
          <path className="ear" d="M178 92q8 12 0 24M186 84q14 20 0 40" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
