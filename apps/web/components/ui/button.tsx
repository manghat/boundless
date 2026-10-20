import { forwardRef } from "react";
import { cn } from "@/lib/cn";

/**
 * One button system. Three looks, each with one job:
 *   primary   — ink; the single next step in a region
 *   secondary — raised paper with a rule; alternatives and repeat actions
 *   ghost     — no chrome until hover; dismiss, cancel, "not now"
 */
type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-ink/85",
  secondary: "bg-paper-raised text-ink border border-rule hover:border-ink-faint",
  ghost: "text-ink-soft hover:text-ink hover:bg-paper-sunk",
};
const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-small gap-1.5",
  md: "h-8 px-3 text-ui gap-1.5",
  lg: "h-9 px-4 text-ui gap-1.5",
};

/** Button classes for things that aren't <button>s — links, mostly. */
export function buttonClass({ variant = "primary", size = "md", className }: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(
    "inline-flex select-none items-center justify-center rounded-[var(--radius-control)] font-medium whitespace-nowrap",
    "transition-[background,color,border,box-shadow,transform,opacity] duration-200 ease-[var(--ease-out-soft)] active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-45",
    variants[variant],
    sizes[size],
    className,
  );
}

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant, size, className, ...props }, ref) {
  return <button ref={ref} className={buttonClass({ variant, size, className })} {...props} />;
});
