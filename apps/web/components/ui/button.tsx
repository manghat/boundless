import { forwardRef } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "quiet";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-ink/85 dark:bg-ink dark:text-paper",
  secondary: "bg-paper-raised text-ink border border-rule hover:border-ink-faint hover:bg-paper-raised",
  ghost: "text-ink-soft hover:text-ink hover:bg-paper-sunk",
  quiet: "text-ink-faint hover:text-ink underline-offset-4 hover:underline",
};
const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-[0.75rem] gap-1.5",
  md: "h-8 px-3 text-[0.8125rem] gap-1.5",
  lg: "h-10 px-4 text-sm gap-2",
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
