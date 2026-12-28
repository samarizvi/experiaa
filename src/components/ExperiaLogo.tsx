interface ExperiaLogoProps {
  tone?: 'dark' | 'light'
  className?: string
}

export function ExperiaLogo({ tone = 'dark', className = '' }: ExperiaLogoProps) {
  const isLight = tone === 'light'

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          stroke={isLight ? '#E3D6BF' : '#2B1E23'}
          strokeOpacity={isLight ? 0.5 : 0.35}
          strokeWidth="1"
        />
        <path
          d="M7.5 19.5C9.5 13 13 9.5 20.5 8.5"
          stroke={isLight ? '#F4EFE6' : '#2B1E23'}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M7.5 19.5C14 18.5 18.5 14 20.5 8.5"
          stroke="#933B5B"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="20.5" cy="8.5" r="2.1" fill="#933B5B" />
      </svg>
      <span
        className={`font-display text-[1.6rem] leading-none tracking-[0.02em] font-medium ${
          isLight ? 'text-light-cream' : 'text-deep-plum'
        }`}
      >
        Experia
      </span>
    </span>
  )
}
