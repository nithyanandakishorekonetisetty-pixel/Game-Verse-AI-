interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="gv-crest" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3A0CA3" />
            <stop offset="55%" stopColor="#00B4D8" />
            <stop offset="100%" stopColor="#90E0EF" />
          </linearGradient>
        </defs>
        <path
          d="M18 2L32 10V26L18 34L4 26V10L18 2Z"
          fill="#0F142B"
          stroke="url(#gv-crest)"
          strokeWidth="2.2"
        />
        <path
          d="M11 16.5C11 14.567 12.567 13 14.5 13H21.5C23.433 13 25 14.567 25 16.5V19.5C25 21.433 23.433 23 21.5 23H19.8L18 20.5H18L16.2 23H14.5C12.567 23 11 21.433 11 19.5V16.5Z"
          stroke="#48CAE4"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="14.5" cy="18" r="1.3" fill="#90E0EF" />
        <circle cx="21.5" cy="18" r="1.3" fill="#7209B7" />
      </svg>
      {!compact && (
        <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0B1026] dark:text-white whitespace-nowrap">
          GAMEVERSE <span className="text-[#0077B6] dark:text-[#48CAE4]">AI</span>
        </span>
      )}
    </span>
  );
}
