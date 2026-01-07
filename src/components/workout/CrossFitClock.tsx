import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";

interface CrossFitClockProps {
  isActive: boolean;
  timeLeft?: number; // For countdown mode
  elapsedTime?: number; // For elapsed time mode
  mode?: "countdown" | "elapsed" | "stopwatch";
  onTimeUp?: () => void;
  size?: "small" | "medium" | "large";
  color?: "red" | "green" | "blue" | "orange";
}

const CrossFitClock = ({
  isActive,
  timeLeft,
  elapsedTime = 0,
  mode = "countdown",
  onTimeUp,
  size = "large",
  color = "red",
}: CrossFitClockProps) => {
  // Format time for display (MM:SS or HH:MM:SS)
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Determine time to display based on mode
  const timeToDisplay = mode === "countdown" && timeLeft !== undefined 
    ? timeLeft 
    : (elapsedTime || 0);
  const formattedTime = formatTime(timeToDisplay);

  // Color classes
  const colorClasses = {
    red: "text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]",
    green: "text-green-500 drop-shadow-[0_0_10px_rgba(34,197,94,0.8)]",
    blue: "text-blue-500 drop-shadow-[0_0_10px_rgba(59,130,246,0.8)]",
    orange: "text-orange-500 drop-shadow-[0_0_10px_rgba(249,115,22,0.8)]",
  };

  // Size classes
  const sizeClasses = {
    small: "text-4xl md:text-5xl",
    medium: "text-6xl md:text-7xl",
    large: "text-7xl md:text-8xl lg:text-9xl",
  };

  return (
    <Card className="bg-black border-2 border-gray-800 rounded-lg p-6 md:p-8 shadow-2xl">
      <div className="flex flex-col items-center justify-center">
        {/* LED-style display */}
        <div
          className={`font-mono font-bold ${sizeClasses[size]} ${colorClasses[color]} tracking-wider select-none`}
          style={{
            fontFamily: "'Courier New', monospace",
            textShadow: `0 0 20px currentColor, 0 0 40px currentColor, 0 0 60px currentColor`,
            letterSpacing: "0.1em",
          }}
        >
          {formattedTime}
        </div>
        
        {/* Status indicator */}
        <div className="mt-4 flex items-center gap-2">
          <div
            className={`w-3 h-3 rounded-full ${
              isActive ? "bg-red-500 animate-pulse" : "bg-gray-600"
            }`}
            style={{
              boxShadow: isActive ? "0 0 10px rgba(239,68,68,0.8)" : "none",
            }}
          />
          <span className="text-sm text-gray-400 font-semibold uppercase tracking-wider">
            {isActive ? "Active" : "Paused"}
          </span>
        </div>
      </div>
    </Card>
  );
};

export default CrossFitClock;

