import { forwardRef } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "quiet";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-ink text-paper hover:bg-ink/90 shadow-[0_1px_0_oklch(1_0_0/0.15)_inset,0_6px_16px_-8px_oklch(0.2_0.02_50/0.6)] dark:bg-ink dark:text-paper",
  secondary: "bg-paper-raised text-ink border border-rule hover:border-ink-faint hover:bg-paper-raised",
  ghost: "text-ink-soft hover:text-ink hover:bg-paper-sunk",
  quiet: "text-ink-faint hover:text-ink underline-offset-4 hover:underline",
};
const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[0.8125rem] gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-[0.9375rem] gap-2.5",
};

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", className, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex select-none items-center justify-center rounded-[var(--radius-control)] font-medium whitespace-nowrap",
        "transition-[background,color,border,box-shadow,transform] duration-200 ease-[var(--ease-out-soft)] active:scale-[0.98]",
        "disabled:pointer-events-none disabled:opacity-45",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
});
