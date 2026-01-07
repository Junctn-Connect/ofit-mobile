"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import { Badge } from "@/components/ui/badge"

interface TabProps {
  text: string
  selected: boolean
  setSelected: (text: string) => void
  discount?: boolean
}

export function Tab({
  text,
  selected,
  setSelected,
  discount = false,
}: TabProps) {
  return (
    <button
      onClick={() => setSelected(text)}
      className={cn(
        "relative w-fit px-4 py-2 text-sm font-semibold capitalize",
        "text-foreground transition-colors",
        discount && "flex items-center justify-center gap-2.5"
      )}
    >
      <span className="relative z-10">{text}</span>

      {selected && (
        <span className="absolute inset-0 z-0 rounded-full bg-background shadow-sm transition-all duration-200" />
      )}

      {discount && (
        <Badge
          variant="secondary"
          className={cn(
            "relative z-10 whitespace-nowrap shadow-none",
            selected ? "bg-muted" : ""
          )}
          style={!selected ? { backgroundColor: 'hsl(171, 53%, 56%)', color: 'hsl(171, 53%, 20%)' } : undefined}
        >
          Save 35%
        </Badge>
      )}
    </button>
  )
}

