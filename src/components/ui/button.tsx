import Link from 'next/link';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'transparent' | 'white';
export type ButtonSize = 'md' | 'sm';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-white border-transparent hover:bg-white hover:text-brand',
  transparent:
    'bg-white/10 text-white border-white/10 hover:bg-brand hover:border-brand hover:text-white',
  white:
    'bg-white text-brand border-white hover:bg-brand-hover hover:border-brand-hover hover:text-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'h-[66px] md:h-[70px] px-8 text-[15px] md:text-[16px]',
  sm: 'h-[52px] px-7 text-[14px]',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}) {
  return cn(
    'inline-flex items-center justify-center gap-2.5 rounded-full border font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-colors duration-300 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.985] disabled:opacity-60 disabled:pointer-events-none',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );
}

interface ActionButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ActionButtonProps) {
  return (
    <button
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
}

interface LinkButtonProps
  extends Omit<ComponentPropsWithoutRef<typeof Link>, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

export function LinkButton({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {children}
    </Link>
  );
}
