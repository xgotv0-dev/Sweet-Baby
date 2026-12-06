import React from 'react';

interface CircularBudgetRingProps {
  totalIncome: number;
  totalExpenses: number;
  size?: number;
  strokeWidth?: number;
}

export const CircularBudgetRing: React.FC<CircularBudgetRingProps> = ({
  totalIncome,
  totalExpenses,
  size = 112,
  strokeWidth = 10,
}) => {
  const remaining = totalIncome - totalExpenses;
  const spentPercent =
    totalIncome > 0 ? Math.min(100, Math.max(0, Math.round((totalExpenses / totalIncome) * 100))) : 0;
  const remainingPercent = Math.max(0, 100 - spentPercent);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (spentPercent / 100) * circumference;

  const isCritical = spentPercent >= 85 || remaining <= 0;
  const isWarning = spentPercent >= 65 && !isCritical;

  const strokeColor = isCritical
    ? 'var(--color-error)'
    : isWarning
    ? 'var(--color-primary)'
    : 'var(--color-tertiary)';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="var(--color-surface-container-highest)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 450ms ease, stroke 300ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight tabular-nums">
        <span
          className={`font-headline-sm font-bold ${
            isCritical ? 'text-error' : isWarning ? 'text-primary' : 'text-tertiary'
          }`}
        >
          {spentPercent}%
        </span>
        <span className="font-label-sm text-on-surface-variant">
          متبقي {remainingPercent}%
        </span>
      </div>
    </div>
  );
};
