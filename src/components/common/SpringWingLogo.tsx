import React from 'react';

interface SpringWingLogoProps {
  size?: number;
  variant?: 'student' | 'tech' | 'inverse';
  showWordmark?: boolean;
}

export const SpringWingLogo: React.FC<SpringWingLogoProps> = ({
  size = 38,
  variant = 'student',
  showWordmark = true,
}) => {
  const primaryColor =
    variant === 'inverse'
      ? '#FFFFFF'
      : variant === 'tech'
        ? '#4F7FA8'
        : '#397D76';
  const secondaryColor =
    variant === 'inverse'
      ? '#E8B36C'
      : variant === 'tech'
        ? '#397D76'
        : '#E8B36C';

  return (
    <div className="inline-flex items-center gap-3 shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer soft growth shield */}
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="13"
          fill={variant === 'inverse' ? 'rgba(255,255,255,0.12)' : 'var(--sw-surface-soft)'}
          stroke={primaryColor}
          strokeWidth="1.75"
        />
        {/* Abstract primary wing + organic leaf arc */}
        <path
          d="M11 33C13 21 21 13 36 12C33 21 26 27 17 29"
          stroke={primaryColor}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Secondary wing trajectory */}
        <path
          d="M14 36C21 34 29 29 35 22"
          stroke={secondaryColor}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Neural interaction nodes */}
        <circle cx="17" cy="29" r="3" fill={primaryColor} />
        <circle cx="26" cy="19" r="2.6" fill={secondaryColor} />
        <circle cx="36" cy="12" r="2.8" fill={primaryColor} />
      </svg>
      {showWordmark && (
        <div className="flex flex-col leading-tight whitespace-nowrap shrink-0">
          <span
            className="text-base font-bold tracking-tight"
            style={{ color: variant === 'inverse' ? '#FFFFFF' : 'var(--sw-text)' }}
          >
            春和有翼
          </span>
          <span
            className="text-xs font-medium tracking-wide"
            style={{ color: variant === 'inverse' ? 'rgba(255,255,255,0.78)' : 'var(--sw-text-secondary)' }}
          >
            SpringWing AI
          </span>
        </div>
      )}
    </div>
  );
};
