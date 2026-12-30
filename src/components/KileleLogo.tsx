interface KileleLogoProps {
  className?: string;
  size?: number;
  variant?: 'default' | 'inverted';
}

/**
 * Geometric summit-shield brand mark for Kilele Microfinance.
 * "Kilele" (Swahili: summit / peak) combines an upward ridge representing
 * inclusive financial progress with a stable square-shield frame for prudential trust.
 */
export function KileleLogoMark({
  className = '',
  size = 30,
  variant = 'default',
}: KileleLogoProps) {
  const frameFill = variant === 'inverted' ? '#13635C' : '#0B4F4A';
  const strokeColor = variant === 'inverted' ? '#2DD4BF' : 'none';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x={variant === 'inverted' ? '0.75' : '0'}
        y={variant === 'inverted' ? '0.75' : '0'}
        width={variant === 'inverted' ? '34.5' : '36'}
        height={variant === 'inverted' ? '34.5' : '36'}
        rx="8"
        fill={frameFill}
        stroke={strokeColor}
        strokeOpacity={variant === 'inverted' ? '0.35' : '0'}
        strokeWidth="1.25"
      />
      <path
        d="M6.5 24.5L14.2 12.2L19.1 19.6L22.5 14.8L29.5 24.5H6.5Z"
        fill="#FFFFFF"
        fillOpacity="0.96"
      />
      <path
        d="M14.2 12.2L17.4 17.0L14.2 21.5L11.0 17.0L14.2 12.2Z"
        fill="#0B4F4A"
        fillOpacity="0.22"
      />
      <path
        d="M22.5 10.0L24.8 13.3H20.2L22.5 10.0Z"
        fill="#F59E0B"
      />
      <rect x="6.5" y="26.5" width="23" height="2" rx="1" fill="#FBBF24" />
    </svg>
  );
}
