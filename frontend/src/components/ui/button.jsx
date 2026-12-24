import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { motion } from "framer-motion"
import { cn } from "../../utils"

// ─── Gradient style applied to every primary button ───────────────────────────
const GRADIENT_STYLE = {
  background: "linear-gradient(135deg, #0563f3 0%, #7c3aed 100%)",
  color: "#ffffff",
  border: "none",
  boxShadow: "0 4px 15px rgba(5, 99, 243, 0.3)",
}

const GRADIENT_CLASSES =
  "text-white font-semibold transition-all duration-300 hover:brightness-110 hover:-translate-y-[1px] active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none"

const Button = React.forwardRef(
  ({ className, variant = "default", size = "default", asChild = false, style, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"

    const motionProps = !asChild
      ? {
          whileHover: { scale: 1.02, y: -1 },
          whileTap: { scale: 0.98 },
          transition: { type: "spring", stiffness: 400, damping: 17 },
        }
      : {}

    // ── Variant class mapping ─────────────────────────────────────────────────
    const variantClasses = {
      // All primary variants use the same gradient (inline style handles gradient)
      default: GRADIENT_CLASSES,
      glow:    GRADIENT_CLASSES + " shadow-[0_0_20px_rgba(124,58,237,0.45)]",
      destructive:
        "text-white font-semibold transition-all duration-300 hover:brightness-110 disabled:opacity-50 disabled:pointer-events-none",
      // Secondary / utility variants — no gradient
      outline:
        "border border-white/15 bg-transparent text-foreground hover:bg-white/8 transition-all duration-300",
      secondary:
        "bg-white/8 text-foreground border border-white/10 hover:bg-white/12 transition-all duration-300",
      ghost: "bg-transparent text-foreground hover:bg-white/10 transition-colors duration-300",
      link:  "text-primary underline-offset-4 hover:underline transition-colors bg-transparent",
    }

    // ── Variant style (inline) mapping ───────────────────────────────────────
    const isPrimary = !variant || ["default", "glow"].includes(variant)
    const isDestructive = variant === "destructive"

    const variantStyle = isPrimary
      ? GRADIENT_STYLE
      : isDestructive
      ? { background: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)", color: "#fff", border: "none", boxShadow: "0 4px 15px rgba(220,38,38,0.25)" }
      // Explicitly override global CSS rule for utility variants
      : variant === "outline"
      ? { background: "transparent", color: "inherit", boxShadow: "none", border: "1px solid rgba(255,255,255,0.15)" }
      : variant === "ghost"
      ? { background: "transparent", color: "inherit", boxShadow: "none", border: "none" }
      : variant === "secondary"
      ? { background: "rgba(255,255,255,0.08)", color: "inherit", boxShadow: "none", border: "1px solid rgba(255,255,255,0.1)" }
      : variant === "link"
      ? { background: "transparent", color: "var(--primary)", boxShadow: "none", border: "none" }
      : {}

    // ── Size mapping ─────────────────────────────────────────────────────────
    const sizeClasses = {
      default: "h-10 px-4 py-2 text-sm",
      sm:      "h-9 px-3 text-sm rounded-[10px]",
      lg:      "h-12 px-8 text-base",
      icon:    "h-10 w-10 p-0",
    }

    const baseClasses =
      "inline-flex items-center justify-center whitespace-nowrap rounded-[12px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"

    const combinedClass = cn(
      baseClasses,
      variantClasses[variant] ?? variantClasses.default,
      sizeClasses[size] ?? sizeClasses.default,
      className
    )

    const combinedStyle = { ...variantStyle, ...style }

    if (asChild) {
      return (
        <Comp
          className={combinedClass}
          style={combinedStyle}
          ref={ref}
          {...props}
        />
      )
    }

    return (
      <motion.button
        className={combinedClass}
        style={combinedStyle}
        ref={ref}
        {...motionProps}
        {...props}
      />
    )
  }
)

Button.displayName = "Button"

export { Button }

