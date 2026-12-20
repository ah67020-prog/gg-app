interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 38, className = '' }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="ahArchGrad" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e9c32" />
          <stop offset="100%" stopColor="#083812" />
        </linearGradient>
        <linearGradient id="ahGoldRim" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffe46b" />
          <stop offset="100%" stopColor="#d9a100" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="18" fill="url(#ahArchGrad)" stroke="url(#ahGoldRim)" strokeWidth="3" />
      {/* Bold stylized A-H grass blade mark */}
      <path
        d="M17 44V26.5C17 22.9 19.9 20 23.5 20H28V44"
        stroke="#FFFFFF"
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M17 34H28" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M36 20V44M36 33H47M47 20V44" stroke="#FFFFFF" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Rising grass blade swoosh */}
      <path
        d="M32 45C36 36 42 25 51 15C46 25 41 35 37 46"
        fill="#7ef045"
      />
      <path d="M16 50C26 46 38 46 48 50" stroke="#f4c41f" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
