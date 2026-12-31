import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

export interface BigButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  color?: string;
  shadowColor?: string;
  textColor?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  rounded?: 'default' | 'full';
  children: ReactNode;
}

const SIZE_CLASSES: Record<NonNullable<BigButtonProps['size']>, string> = {
  sm: 'min-h-12 px-4 py-2 text-base gap-2',
  md: 'min-h-14 px-5 py-3 text-lg gap-2.5',
  lg: 'min-h-16 px-7 py-4 text-xl gap-3',
  xl: 'min-h-20 px-8 py-5 text-2xl gap-3.5',
};

export const BigButton = forwardRef<HTMLButtonElement, BigButtonProps>(function BigButton(
  {
    color = 'var(--ll-primary)',
    shadowColor = 'var(--ll-primary-dark)',
    textColor = '#ffffff',
    size = 'md',
    rounded = 'default',
    className = '',
    style,
    disabled,
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled}
      className={[
        'toy-press inline-flex items-center justify-center font-display font-bold tracking-wide cursor-pointer',
        rounded === 'full' ? 'rounded-full' : 'rounded-[1.25rem]',
        SIZE_CLASSES[size],
        disabled ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-105',
        className,
      ].join(' ')}
      style={{
        backgroundColor: color,
        color: textColor,
        boxShadow: `0 6px 0 ${shadowColor}, 0 10px 18px -8px rgba(42, 45, 67, 0.22)`,
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
});
