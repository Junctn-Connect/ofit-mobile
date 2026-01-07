// Re-export Sonner toast functions for compatibility
export { toast } from "sonner"

// Provide a compatibility layer for useToast
export function useToast() {
  return {
    toast: (options: {
      title?: string
      description?: string
      variant?: "default" | "destructive"
    }) => {
      const { toast } = require("sonner")

      if (options.variant === "destructive") {
        return toast.error(options.title, {
          description: options.description,
        })
      }

      return toast(options.title, {
        description: options.description,
      })
    },
    dismiss: () => {
      const { toast } = require("sonner")
      toast.dismiss()
    },
    toasts: [], // Empty array for compatibility
  }
}
