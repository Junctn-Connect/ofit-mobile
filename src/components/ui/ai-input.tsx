"use client"

import React from "react"
import { cx } from "class-variance-authority"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { MessageSquare } from "lucide-react"

interface OrbProps {
  dimension?: string
  className?: string
  tones?: {
    base?: string
    accent1?: string
    accent2?: string
    accent3?: string
  }
  spinDuration?: number
}

const ColorOrb: React.FC<OrbProps> = ({
  dimension = "192px",
  className,
  tones,
  spinDuration = 20,
}) => {
  const fallbackTones = {
    base: "oklch(95% 0.02 264.695)",
    accent1: "oklch(75% 0.15 350)",
    accent2: "oklch(80% 0.12 200)",
    accent3: "oklch(78% 0.14 280)",
  }

  const palette = { ...fallbackTones, ...tones }

  const dimValue = parseInt(dimension.replace("px", ""), 10)

  const blurStrength =
    dimValue < 50 ? Math.max(dimValue * 0.008, 1) : Math.max(dimValue * 0.015, 4)

  const contrastStrength =
    dimValue < 50 ? Math.max(dimValue * 0.004, 1.2) : Math.max(dimValue * 0.008, 1.5)

  const pixelDot = dimValue < 50 ? Math.max(dimValue * 0.004, 0.05) : Math.max(dimValue * 0.008, 0.1)

  const shadowRange = dimValue < 50 ? Math.max(dimValue * 0.004, 0.5) : Math.max(dimValue * 0.008, 2)

  const maskRadius =
    dimValue < 30 ? "0%" : dimValue < 50 ? "5%" : dimValue < 100 ? "15%" : "25%"

  const adjustedContrast =
    dimValue < 30 ? 1.1 : dimValue < 50 ? Math.max(contrastStrength * 1.2, 1.3) : contrastStrength

  return (
    <div
      className={cn("color-orb", className)}
      style={{
        width: dimension,
        height: dimension,
        "--base": palette.base,
        "--accent1": palette.accent1,
        "--accent2": palette.accent2,
        "--accent3": palette.accent3,
        "--spin-duration": `${spinDuration}s`,
        "--blur": `${blurStrength}px`,
        "--contrast": adjustedContrast,
        "--dot": `${pixelDot}px`,
        "--shadow": `${shadowRange}px`,
        "--mask": maskRadius,
      } as React.CSSProperties}
    >
      <style jsx>{`
        @property --angle {
          syntax: "<angle>";
          inherits: false;
          initial-value: 0deg;
        }

        .color-orb {
          display: grid;
          grid-template-areas: "stack";
          overflow: hidden;
          border-radius: 50%;
          position: relative;
          transform: scale(1.1);
        }

        .color-orb::before,
        .color-orb::after {
          content: "";
          display: block;
          grid-area: stack;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          transform: translateZ(0);
        }

        .color-orb::before {
          background:
            conic-gradient(
              from calc(var(--angle) * 2) at 25% 70%,
              var(--accent3),
              transparent 20% 80%,
              var(--accent3)
            ),
            conic-gradient(
              from calc(var(--angle) * 2) at 45% 75%,
              var(--accent2),
              transparent 30% 60%,
              var(--accent2)
            ),
            conic-gradient(
              from calc(var(--angle) * -3) at 80% 20%,
              var(--accent1),
              transparent 40% 60%,
              var(--accent1)
            ),
            conic-gradient(
              from calc(var(--angle) * 2) at 15% 5%,
              var(--accent2),
              transparent 10% 90%,
              var(--accent2)
            ),
            conic-gradient(
              from calc(var(--angle) * 1) at 20% 80%,
              var(--accent1),
              transparent 10% 90%,
              var(--accent1)
            ),
            conic-gradient(
              from calc(var(--angle) * -2) at 85% 10%,
              var(--accent3),
              transparent 20% 80%,
              var(--accent3)
            );
          box-shadow: inset var(--base) 0 0 var(--shadow) calc(var(--shadow) * 0.2);
          filter: blur(var(--blur)) contrast(var(--contrast));
          animation: spin var(--spin-duration) linear infinite;
        }

        .color-orb::after {
          background-image: radial-gradient(
            circle at center,
            var(--base) var(--dot),
            transparent var(--dot)
          );
          background-size: calc(var(--dot) * 2) calc(var(--dot) * 2);
          backdrop-filter: blur(calc(var(--blur) * 2)) contrast(calc(var(--contrast) * 2));
          mix-blend-mode: overlay;
        }

        .color-orb[style*="--mask: 0%"]::after {
          mask-image: none;
        }

        .color-orb:not([style*="--mask: 0%"])::after {
          mask-image: radial-gradient(black var(--mask), transparent 75%);
        }

        @keyframes spin {
          to {
            --angle: 360deg;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .color-orb::before {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}

const SPEED_FACTOR = 1

interface ContextShape {
  showForm: boolean
  successFlag: boolean
  triggerOpen: () => void
  triggerClose: () => void
}

const FormContext = React.createContext({} as ContextShape)
const useFormContext = () => React.useContext(FormContext)

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
}

interface MorphPanelProps {
  onSubmit?: (message: string) => void;
  onFormOpen?: () => void;
  messages?: Message[];
  isLoading?: boolean;
}

export function MorphPanel({ onSubmit, onFormOpen, messages = [], isLoading = false }: MorphPanelProps) {
  const wrapperRef = React.useRef<HTMLDivElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  const [showForm, setShowForm] = React.useState(false)
  const [successFlag, setSuccessFlag] = React.useState(false)

  React.useEffect(() => {
    if (messages.length > 0 && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const triggerClose = React.useCallback(() => {
    setShowForm(false)
    textareaRef.current?.blur()
  }, [])

  const triggerOpen = React.useCallback(() => {
    setShowForm(true)
    onFormOpen?.()
    setTimeout(() => {
      textareaRef.current?.focus()
    })
  }, [onFormOpen])

  const handleSuccess = React.useCallback(() => {
    setSuccessFlag(true)
    setTimeout(() => setSuccessFlag(false), 1500)
  }, [])

  React.useEffect(() => {
    function clickOutsideHandler(e: MouseEvent) {
      // Only close if it's a left click (button 0) and not during composition
      if (e.button === 0 && wrapperRef.current && !wrapperRef.current.contains(e.target as Node) && showForm) {
        // Add a small delay to prevent closing during typing
        setTimeout(() => {
          if (showForm) {
            triggerClose()
          }
        }, 100)
      }
    }
    document.addEventListener("mousedown", clickOutsideHandler)
    return () => document.removeEventListener("mousedown", clickOutsideHandler)
  }, [showForm, triggerClose])

  const ctx = React.useMemo(
    () => ({ showForm, successFlag, triggerOpen, triggerClose }),
    [showForm, successFlag, triggerOpen, triggerClose]
  )

  return (
    <div className="flex items-center justify-center" style={{ width: FORM_WIDTH, height: FORM_HEIGHT }}>
      <div
        ref={wrapperRef}
        data-panel
        className={cx(
          "bg-background relative bottom-8 z-3 flex flex-col items-center overflow-hidden border max-sm:bottom-5 transition-all duration-500 ease-out",
          showForm ? "rounded-lg" : "rounded-full"
        )}
        style={{
          width: showForm ? FORM_WIDTH : "auto",
          height: showForm ? (messages.length > 0 ? 500 : FORM_HEIGHT) : 44,
        }}
      >
        <FormContext.Provider value={ctx}>
          <DockBar />
          {showForm && messages.length > 0 && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 w-full min-h-[300px] max-h-[450px]">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    'flex gap-2',
                    message.sender === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.sender === 'assistant' && (
                    <div className="h-6 w-6 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 flex items-center justify-center flex-shrink-0 mt-1">
                      <MessageSquare className="h-3 w-3 text-white" />
                    </div>
                  )}
                  <div
                    className={cn(
                      'max-w-[75%] rounded-lg px-3 py-2 text-xs',
                      message.sender === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-muted border border-border text-foreground'
                    )}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
                  </div>
                  {message.sender === 'user' && (
                    <div className="h-6 w-6 rounded-full bg-gradient-to-r from-muted to-muted/80 flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-[10px] font-medium text-muted-foreground">You</span>
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-2 justify-start">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="h-3 w-3 text-white" />
                  </div>
                  <div className="bg-muted border border-border rounded-lg px-3 py-2">
                    <div className="flex gap-1">
                      <div className="h-1.5 w-1.5 bg-blue-600/60 rounded-full animate-bounce" />
                      <div className="h-1.5 w-1.5 bg-blue-600/60 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="h-1.5 w-1.5 bg-blue-600/60 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
          <InputForm ref={textareaRef} onSuccess={handleSuccess} onSubmit={onSubmit} />
        </FormContext.Provider>
      </div>
    </div>
  )
}

function DockBar() {
  const { showForm, triggerOpen } = useFormContext()
  return (
    <footer className="mt-auto flex h-[44px] items-center justify-center whitespace-nowrap select-none">
      <div className="flex items-center justify-center gap-2 px-3 max-sm:h-10 max-sm:px-2">
        <div className="flex w-fit items-center gap-2">
          {!showForm && (
            <div className="transition-opacity duration-200">
              <ColorOrb dimension="24px" tones={{ base: "oklch(22.64% 0 0)" }} />
            </div>
          )}
        </div>

        <Button
          type="button"
          className="flex h-fit flex-1 justify-end rounded-full px-2 !py-0.5"
          variant="ghost"
          onClick={triggerOpen}
        >
          <span className="truncate">Ask AI</span>
        </Button>
      </div>
    </footer>
  )
}

const FORM_WIDTH = 360
const FORM_HEIGHT = 200

function InputForm({ ref, onSuccess, onSubmit }: { ref: React.Ref<HTMLTextAreaElement>; onSuccess: () => void; onSubmit?: (message: string) => void }) {
  const { triggerClose, showForm } = useFormContext()
  const [message, setMessage] = React.useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (message.trim() && onSubmit) {
      onSubmit(message.trim())
      setMessage("")
      onSuccess()
    }
  }

  function handleKeys(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Escape") triggerClose()
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (message.trim() && onSubmit) {
        onSubmit(message.trim())
        setMessage("")
        onSuccess()
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="absolute bottom-0 transition-opacity duration-300"
      style={{
        width: FORM_WIDTH,
        height: FORM_HEIGHT,
        pointerEvents: showForm ? "all" : "none",
        opacity: showForm ? 1 : 0
      }}
    >
      {showForm && (
        <div className="flex h-full flex-col p-1 animate-in fade-in duration-300">
          <textarea
            ref={ref}
            placeholder=""
            name="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="h-full w-full resize-none scroll-py-2 rounded-md p-4 outline-0"
            required
            onKeyDown={handleKeys}
            spellCheck={false}
          />
        </div>
      )}

      {showForm && (
        <div className="absolute top-2 left-3 animate-in fade-in duration-300 delay-100">
          <ColorOrb dimension="24px" tones={{ base: "oklch(22.64% 0 0)" }} />
        </div>
      )}
    </form>
  )
}

const SPRING_LOGO = { type: "spring", stiffness: 350 / SPEED_FACTOR, damping: 35 } as const

function KeyHint({ children, className }: { children: string; className?: string }) {
  return (
    <kbd
      className={cx(
        "text-foreground flex h-6 w-fit items-center justify-center rounded-sm border px-[6px] font-sans",
        className
      )}
    >
      {children}
    </kbd>
  )
}

export default MorphPanel
