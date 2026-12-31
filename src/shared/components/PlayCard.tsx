import type { HTMLAttributes, ReactNode } from 'react';

export interface PlayCardProps extends HTMLAttributes<HTMLDivElement> {
  tint?: string;
  borderColor?: string;
  children: ReactNode;
}

export function PlayCard({
  tint = 'var(--ll-surface)',
  borderColor = 'var(--ll-border)',
  className = '',
  style,
  children,
  ...props
}: PlayCardProps) {
  return (
    <div
      className={`rounded-[1.75rem] border-2 ${className}`}
      style={{
        backgroundColor: tint,
        borderColor,
        boxShadow: `0 7px 0 ${borderColor}, 0 14px 26px -12px rgba(42, 45, 67, 0.14)`,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
