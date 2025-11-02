import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const paginationVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md border border-transparent px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
        active: "bg-primary text-primary-foreground hover:bg-primary/90",
        disabled: "text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

type PaginationProps = React.HTMLAttributes<HTMLElement>

export function Pagination({ className, ...props }: PaginationProps) {
  return <nav role="navigation" aria-label="pagination" className={cn("mx-auto flex w-full justify-center", className)} {...props} />
}

export function PaginationContent({ className, ...props }: React.HTMLAttributes<HTMLUListElement>) {
  return <ul className={cn("flex flex-row items-center gap-2", className)} {...props} />
}

type PaginationItemProps = React.HTMLAttributes<HTMLLIElement>

export function PaginationItem({ className, ...props }: PaginationItemProps) {
  return <li className={cn(className)} {...props} />
}

type PaginationLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> &
  VariantProps<typeof paginationVariants>

export function PaginationLink({ className, variant, ...props }: PaginationLinkProps) {
  return <a className={cn(paginationVariants({ variant }), className)} {...props} />
}

type PaginationButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof paginationVariants>

export function PaginationButton({ className, variant, ...props }: PaginationButtonProps) {
  return <button className={cn(paginationVariants({ variant }), className)} {...props} />
}
