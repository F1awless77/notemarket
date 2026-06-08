import { cn } from "../../lib/utils.ts"
import type { ButtonHTMLAttributes } from "react"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "accent" | "outline" | "ghost" | "destructive"
  size?: "default" | "sm" | "lg"
}

export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--primary))] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none"

  const variants = {
    default:
      "bg-primary text-primary-foreground shadow-sm hover:shadow-md hover:brightness-110 active:scale-[0.97]",
    secondary:
      "bg-secondary text-secondary-foreground shadow-sm hover:shadow-md hover:brightness-110 active:scale-[0.97]",
    accent:
      "bg-accent text-accent-foreground shadow-sm hover:shadow-md hover:brightness-110 active:scale-[0.97]",
    outline:
      "border border-border bg-background hover:bg-muted hover:border-primary/30 active:scale-[0.97]",
    ghost: "hover:bg-muted hover:text-foreground",
    destructive:
      "bg-destructive text-white shadow-sm hover:brightness-110 active:scale-[0.97]",
  }

  const sizes = {
    default: "h-10 px-4 py-2 text-sm",
    sm: "h-9 rounded-md px-3 text-xs",
    lg: "h-12 rounded-lg px-8 text-base",
  }

  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  )
}
