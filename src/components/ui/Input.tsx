import { cn } from "@/lib/cn";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-12 w-full rounded-xl border border-line bg-surface px-4 text-base placeholder:text-muted/70",
        "focus:border-leaf focus:outline focus:outline-2 focus:outline-leaf/30",
        className
      )}
      {...props}
    />
  );
}
