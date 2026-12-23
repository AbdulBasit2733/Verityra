import { useId } from "react"

// A decorative exam sheet, exercise book and pencil on graph paper.
export function StudyIllustration() {
  const id = useId()
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 182"
      className="pointer-events-none absolute right-2 bottom-2 hidden h-14 w-[36%] min-[375px]:block sm:top-1/2 sm:right-0 sm:h-[90%] sm:max-h-56 sm:w-[46%] sm:-translate-y-1/2 xl:right-[5%]"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
          <path stroke="white" strokeOpacity=".14" d="M18 0H0V18" />
        </pattern>
      </defs>
      <path d="M30 90Q55 15 196 13T380 86T197 172T30 90" fill={`url(#${id})`} />
      <ellipse cx="210" cy="147" rx="132" ry="14" fill="black" opacity=".18" />
      <path
        d="M57 124q-19-37 77-74t206-12q38 18-28 61t-190 48q-42 0-65-23Z"
        stroke="white"
        strokeOpacity=".5"
        strokeDasharray="4 6"
      />
      <g transform="translate(125 13) rotate(-13 54 72)">
        <rect
          x="2"
          y="7"
          width="110"
          height="140"
          rx="7"
          fill="var(--primary)"
          stroke="var(--foreground)"
          strokeWidth="2"
        />
        <rect x="1" y="4" width="106" height="139" rx="5" fill="white" />
        <rect
          width="110"
          height="138"
          rx="6"
          fill="var(--primary)"
          stroke="#76b5ff"
          strokeWidth="1.4"
        />
        <path d="M12 1v135" stroke="#8fc8ff" />
        <path
          d="M6 4v130"
          stroke="var(--foreground)"
          strokeOpacity=".32"
          strokeWidth="5"
        />
        <text x="22" y="26" fontSize="14" fontWeight="800" fill="white">
          iZONE
        </text>
        <path
          d="M23 36h60m-60 5h39"
          stroke="white"
          opacity=".68"
          strokeWidth="2"
        />
        {[-55, 0, 55].map((n) => (
          <ellipse
            key={n}
            cx="58"
            cy="87"
            rx="37"
            ry="13"
            stroke="white"
            strokeWidth="1.4"
            transform={`rotate(${n} 58 87)`}
          />
        ))}
        <circle cx="58" cy="87" r="5" fill="var(--gold)" />
      </g>
      <g transform="translate(211 34) rotate(10 46 63)">
        <rect
          x="-4"
          y="5"
          width="94"
          height="126"
          rx="5"
          fill="#020b26"
          opacity=".24"
        />
        <rect width="94" height="126" rx="4" fill="white" stroke="#bfd9ff" />
        <path d="M13 15h48" stroke="var(--foreground)" strokeWidth="5" />
        <path d="M13 24h32M13 32h68" stroke="#aac3ea" strokeWidth="2" />
        {[1, 3, 0, 2, 1, 0].map((answer, i) => (
          <g key={i} transform={`translate(14 ${44 + i * 13})`}>
            <path d="M0 0h6" stroke="#6a82a9" strokeWidth="2" />
            {[0, 1, 2, 3].map((n) => (
              <circle
                key={n}
                cx={19 + n * 14}
                r="3.6"
                stroke={answer === n ? "var(--primary)" : "#91a5c8"}
                fill={answer === n ? "var(--primary)" : "none"}
              />
            ))}
          </g>
        ))}
        <path
          d="m67 19 5 5 11-13"
          stroke="var(--status-success)"
          strokeWidth="3"
        />
      </g>
      <g transform="translate(329 36) rotate(33)">
        <path
          d="M1 3Q1-2 6-2h4q5 0 5 5v110l-7 18-7-18Z"
          fill="var(--gold)"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <path d="M5 18v92" stroke="#fff1ad" strokeWidth="3" />
        <path d="M13 18v93" stroke="#e69310" strokeWidth="3" />
        <path d="M1 3q0-5 5-5h4q5 0 5 5v8H1Z" fill="#ff9178" />
        <path d="M1 12h14" stroke="#d7e6ff" strokeWidth="7" />
        <path d="m1 112 7 18 7-18-4 2-3-3-3 3Z" fill="#ffe0aa" />
        <path d="M5 123h6l-3 7Z" fill="#13203a" />
      </g>
      <g stroke="var(--gold)" strokeWidth="2">
        <path d="m88 42 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z M347 112v15m-7-8h14" />
        <circle cx="325" cy="25" r="3" />
      </g>
      <path
        d="m62 134 27-34 12 34Z m24-15 5 9H79Z"
        stroke="#8bc3ff"
        strokeWidth="2"
      />
    </svg>
  )
}
