import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-leaf text-white hover:brightness-110 shadow-card",
  secondary: "bg-saffron-soft text-saffron hover:brightness-95",
  ghost: "bg-transparent text-ink hover:bg-sunken border border-line",
  danger: "bg-danger text-white hover:brightness-110",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-12 px-6 text-base",
};

interface Props {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  href?: string;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  "aria-label"?: string;
}

export function Button({
  variant = "primary", size = "md", loading, href, className, children, disabled, type = "button", onClick, ...rest
}: Props) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition active:scale-[0.98]",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf",
    "disabled:opacity-50 disabled:pointer-events-none",
    variants[variant], sizes[size], className
  );
  if (href && !disabled) return <Link href={href} className={cls} {...rest}>{children}</Link>;
  return (
    <button type={type} className={cls} disabled={disabled || loading} onClick={onClick} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
