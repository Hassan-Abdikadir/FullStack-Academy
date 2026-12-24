import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "../../utils"

function Badge({ className, variant = "default", ...props }) {
  const variants = {
    default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
    secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
    destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
    outline: "text-foreground",
    success: "border-transparent bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25",
    warning: "border-transparent bg-amber-500/15 text-amber-500 hover:bg-amber-500/25",
    glow: "border-primary/20 bg-primary/10 text-primary shadow-[0_0_15px_rgba(5,99,243,0.2)]",
    glass: "bg-white/5 backdrop-blur-md border-white/10 text-white shadow-sm",
    "glow-trace": "border-primary/30 bg-primary/5 text-primary shadow-[0_0_20px_rgba(5,99,243,0.15)] animate-pulse",
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
