import type { SVGProps } from "react";

export function GoldDivider({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`gold-divider ${className}`.trim()}
    >
      <span />
      <svg viewBox="0 0 64 24" fill="none">
        <path
          d="M32 2 37 8 32 12 27 8 32 2Zm0 10 5 4-5 6-5-6 5-4Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M27 8c-5 0-9 2-13 6 4 0 8 0 13-2m10-4c5 0 9 2 13 6-4 0-8 0-13-2M27 16c-4 1-7 3-9 6m19-6c4 1 7 3 9 6"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <circle cx="7" cy="14" r="1.3" fill="currentColor" />
        <circle cx="57" cy="14" r="1.3" fill="currentColor" />
      </svg>
      <span />
    </div>
  );
}

export function RoyalMandala({
  className = "",
  ...props
}: SVGProps<SVGSVGElement>) {
  const outerPetals = Array.from({ length: 16 }, (_, index) => index * 22.5);
  const innerPetals = Array.from({ length: 24 }, (_, index) => index * 15);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 600"
      fill="none"
      className={className}
      focusable="false"
      {...props}
    >
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="300" cy="300" r="278" strokeWidth="1.1" />
        <circle cx="300" cy="300" r="264" strokeWidth=".7" strokeDasharray="1 7" />
        <circle cx="300" cy="300" r="236" strokeWidth="1" />
        <circle cx="300" cy="300" r="214" strokeWidth=".7" strokeDasharray="2 8" />
        {outerPetals.map((angle) => (
          <g key={`outer-${angle}`} transform={`rotate(${angle} 300 300)`}>
            <path
              d="M300 62C319 100 344 136 300 190C256 136 281 100 300 62Z"
              strokeWidth="1.1"
            />
            <path d="M300 82C305 119 322 145 300 174C278 145 295 119 300 82Z" strokeWidth=".7" />
            <path d="M300 42 307 51 300 59 293 51 300 42Z" strokeWidth=".8" />
          </g>
        ))}
        <circle cx="300" cy="300" r="190" strokeWidth="1" />
        <circle cx="300" cy="300" r="176" strokeWidth=".7" strokeDasharray="1 6" />
        {innerPetals.map((angle) => (
          <g key={`inner-${angle}`} transform={`rotate(${angle} 300 300)`}>
            <path
              d="M300 112C314 140 325 159 300 187C275 159 286 140 300 112Z"
              strokeWidth=".9"
            />
            <path d="M300 126 304 136 300 145 296 136 300 126Z" strokeWidth=".7" />
          </g>
        ))}
        <circle cx="300" cy="300" r="105" strokeWidth="1.1" />
        <circle cx="300" cy="300" r="88" strokeWidth=".7" strokeDasharray="2 6" />
        <circle cx="300" cy="300" r="68" strokeWidth="1" />
        {Array.from({ length: 8 }, (_, index) => (
          <g key={`center-${index}`} transform={`rotate(${index * 45} 300 300)`}>
            <path d="M300 222C313 244 322 258 300 278C278 258 287 244 300 222Z" strokeWidth="1" />
          </g>
        ))}
        <path d="M300 272 328 300 300 328 272 300 300 272Z" strokeWidth="1.2" />
        <path d="M300 286 314 300 300 314 286 300 300 286Z" strokeWidth=".8" />
        <circle cx="300" cy="300" r="8" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

export function RoyalCorner({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      focusable="false"
    >
      <path
        d="M4 96V27C4 14 14 4 27 4h69M13 87V31c0-10 8-18 18-18h56M5 69c13-1 22-10 23-23 13-1 22-10 23-23 13-1 22-10 23-23M14 76c10-3 17-10 20-20 10-3 17-10 20-20 10-3 17-10 20-20"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M28 73c13-1 22-10 23-23 13-1 22-10 23-23M35 81c12-4 22-13 26-26 13-4 22-13 26-26M31 53c7 0 12-5 12-12 7 0 12-5 12-12M17 53c11-2 19-10 21-21"
        stroke="currentColor"
        strokeWidth=".9"
        strokeLinecap="round"
      />
      <circle cx="27" cy="27" r="3" fill="currentColor" />
      <circle cx="42" cy="42" r="2" fill="currentColor" />
      <circle cx="14" cy="86" r="1.8" fill="currentColor" />
    </svg>
  );
}
