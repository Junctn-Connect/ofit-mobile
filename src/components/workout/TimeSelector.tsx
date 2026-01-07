'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimeSelectorProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  icon: React.ReactNode;
}

const timePresets = [
  { value: '15', label: '15', emoji: '⚡', color: 'from-blue-400 to-cyan-400' },
  { value: '20', label: '20', emoji: '🏃', color: 'from-green-400 to-emerald-400' },
  { value: '30', label: '30', emoji: '💪', color: 'from-orange-400 to-amber-400' },
  { value: '45', label: '45', emoji: '🔥', color: 'from-red-400 to-rose-400' },
  { value: '60', label: '60', emoji: '⚡', color: 'from-purple-400 to-pink-400' },
  { value: '90', label: '90', emoji: '💀', color: 'from-gray-600 to-gray-800' },
];

const TimeSelector = ({ value, onChange, label, icon }: TimeSelectorProps) => {
  const [isCustom, setIsCustom] = useState(false);

  const handlePresetClick = (presetValue: string) => {
    onChange(presetValue);
    setIsCustom(false);
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    if (newValue && !timePresets.find(p => p.value === newValue)) {
      setIsCustom(true);
    } else {
      setIsCustom(false);
    }
  };

  const handleInputFocus = () => {
    setIsCustom(true);
  };

  return (
    <div className="space-y-3">
      <Label className="text-base font-medium flex items-center gap-2">
        {icon}
        {label}
      </Label>

      {/* Time Presets */}
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
        {timePresets.map((preset) => {
          const isSelected = value === preset.value && !isCustom;
          return (
            <Card
              key={preset.value}
              onClick={() => handlePresetClick(preset.value)}
              className={cn(
                "flex-shrink-0 w-20 h-20 cursor-pointer transition-all duration-300",
                "border-2 flex flex-col items-center justify-center gap-1 p-3",
                "relative overflow-hidden group",
                isSelected
                  ? "border-primary shadow-lg scale-105 bg-gradient-to-br from-primary/10 to-primary-blue/10"
                  : "border-border/40 hover:border-primary/50 hover:shadow-md"
              )}
            >
              {/* Background Gradient */}
              <div
                className={cn(
                  "absolute inset-0 transition-opacity duration-300",
                  isSelected ? "opacity-20" : "opacity-10 group-hover:opacity-15",
                  `bg-gradient-to-br ${preset.color}`
                )}
              />

              {/* Selected Indicator */}
              {isSelected && (
                <div className="absolute top-1 right-1">
                  <div className="w-4 h-4 rounded-full bg-primary" />
                </div>
              )}

              {/* Emoji */}
              <div className="text-2xl relative z-10 transition-transform duration-300 group-hover:scale-110">
                {preset.emoji}
              </div>

              {/* Minutes Label */}
              <span
                className={cn(
                  "text-xs font-semibold relative z-10 transition-colors",
                  isSelected ? "text-primary" : "text-foreground"
                )}
              >
                {preset.label}m
              </span>
            </Card>
          );
        })}
      </div>

      {/* Custom Input */}
      <div className="relative">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Input
              type="number"
              min="10"
              max="180"
              step="5"
              value={value}
              onChange={handleCustomChange}
              onFocus={handleInputFocus}
              placeholder="Custom minutes"
              className={cn(
                "h-14 text-base font-medium pr-12",
                isCustom && value && "border-primary ring-2 ring-primary/20"
              )}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span className="text-sm font-medium">min</span>
            </div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          {value ? (
            <>
              <span className="font-medium text-primary">{value} minutes</span> workout duration
            </>
          ) : (
            'Enter a custom time (10-180 minutes) or select a preset above'
          )}
        </p>
      </div>
    </div>
  );
};

export default TimeSelector;



