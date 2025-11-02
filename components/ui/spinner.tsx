import * as React from "react"

import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const spinnerVariants = cva("inline-flex items-center justify-center", {
  variants: {
    size: {
      sm: "h-4 w-4",
      default: "h-6 w-6",
      lg: "h-8 w-8",
    },
    variant: {
      default: "text-primary",
      muted: "text-muted-foreground",
      light: "text-white",
    },
  },
  defaultVariants: {
    size: "default",
    variant: "default",
  },
})

type SpinnerProps = React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof spinnerVariants>

export function Spinner({ className, size, variant, ...props }: SpinnerProps) {
  return (
    <span
      aria-label="Cargando"
      role="status"
      className={cn("relative", className)}
      {...props}
    >
      <span className={cn("block rounded-full border-2 border-current opacity-20", spinnerVariants({ size, variant }))} />
      <span
        className={cn(
          "absolute inset-0 block rounded-full border-2 border-current border-t-transparent animate-spin",
          spinnerVariants({ size, variant })
        )}
      />
      <span className="sr-only">Cargando…</span>
    </span>
  )
}
