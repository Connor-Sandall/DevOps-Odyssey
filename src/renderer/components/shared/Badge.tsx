import React from "react"

interface BadgeProps {
  label: string
  variant?: "default" | "success" | "warning" | "danger"
  className?: string
}

export function Badge({ label, variant = "default", className = "" }: BadgeProps): React.ReactElement {
  const variants = {
    default: "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200",
    success: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
    warning: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400",
    danger: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {label}
    </span>
  )
}
