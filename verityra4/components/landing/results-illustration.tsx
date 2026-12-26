export function ResultsIllustration() {
  return (
    <svg
      viewBox="0 0 480 318"
      aria-hidden="true"
      className="results-art"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id="cup-gold" x1="0" x2="1">
          <stop stopColor="#ffaf11" />
          <stop offset=".28" stopColor="#ffe887" />
          <stop offset=".68" stopColor="#ffcb29" />
          <stop offset="1" stopColor="#f39a07" />
        </linearGradient>
      </defs>
      <path
        fill="#dbeaff"
        d="M48 257C-9 176 81 62 188 47C307 30 457 73 434 200C402 330 108 303 48 257Z"
      />
      <ellipse cx="237" cy="283" rx="197" ry="11" fill="#bcd6ff" />
      <g stroke="#102e61" strokeWidth="3">
        {/* Three books with alternating spines */}
        <path fill="#1257ed" d="M110 239h255a21 21 0 0 1 0 42H110Z" />
        <path fill="white" d="M112 246h232q-8 15 0 28H112q6-14 0-28Z" />
        <path stroke="#b2d1fd" d="M125 255h183m-153 10h174" />
        <path stroke="#ffdb42" d="M354 246v28m9-28v28" />
        <path fill="#64c5fb" d="M103 201h247v38H103a19 19 0 0 1 0-38Z" />
        <path fill="white" d="M128 207h220q-6 12 0 26H128q-9-13 0-26Z" />
        <path stroke="#b2d1fd" d="M143 215h187m-149 9h123" />
        <path stroke="white" d="M108 209v22" />
        <path fill="#ffce32" d="M145 214h27v47l-13-10-14 10Z" />
        <g className="results-cup">
          <path
            strokeWidth="14"
            d="M184 68h-41q1 66 64 69m90-69h41q-1 66-64 69"
          />
          <path
            stroke="#ffbc16"
            strokeWidth="8"
            d="M184 68h-41q1 66 64 69m90-69h41q-1 66-64 69"
          />
          <path
            fill="url(#cup-gold)"
            d="M227 143h26q-9 31 14 37h-54q23-6 14-37Z"
          />
          <path
            fill="url(#cup-gold)"
            d="M177 47h126c-3 80-25 109-63 109s-60-29-63-109Z"
          />
          <path stroke="#fff3ae" strokeWidth="6" d="M191 66q3 38 17 55" />
          <rect fill="#ffdc4a" x="171" y="38" width="138" height="15" rx="7" />
          <path stroke="white" d="M185 44h57" />
          <path
            fill="#fff8d8"
            d="M240 69l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3Z"
          />
          <rect x="205" y="175" width="70" height="11" rx="5" fill="#ffbf15" />
          <path fill="#164dad" d="M197 184h86l5 17h-96Z" />
          <path stroke="#ffdb48" strokeWidth="6" d="M224 193h32" />
        </g>
        <g transform="rotate(13 364 231)">
          <path fill="#1456ed" d="M339 238v59l18-15 12 12 14-52Z" />
          <path fill="#74afff" d="M353 242l12 51 10-16 19 6-19-53Z" />
          <circle cx="359" cy="222" r="37" fill="url(#cup-gold)" />
          <circle cx="359" cy="222" r="28" fill="#ffdf66" stroke="#d58a00" />
          <path strokeWidth="6" d="M346 222l9 9 17-19" />
        </g>
      </g>
      <g className="results-sparks" strokeWidth="4">
        <path
          stroke="#0754f9"
          d="M87 92l12 8m-18 50l-13 6m286-108 6-10m26 107 12 7M212 15l-4-8"
        />
        <path
          fill="#ffcf21"
          stroke="#e7a000"
          strokeWidth="2"
          d="M110 36l5 15 15 5-15 5-5 15-5-15-15-5 15-5ZM390 70l6 20 20 6-20 6-6 20-6-20-20-6 20-6ZM126 146l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z"
        />
        <path
          stroke="#50af95"
          d="M65 195q-14-14-3-20t8 7m247-18q4-16 20-8t14-5"
        />
      </g>
    </svg>
  )
}
