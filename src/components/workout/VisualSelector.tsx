'use client';

import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface VisualOption {
  value: string;
  label: string;
  icon: string; // Emoji or icon identifier
  gradient: string; // Tailwind gradient classes
}

interface VisualSelectorProps {
  options: VisualOption[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  icon: React.ReactNode;
}

const VisualSelector = ({ options, value, onChange, label, icon }: VisualSelectorProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState(false);

  const scrollTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const handleScroll = () => {
    setIsScrolling(true);
    if (scrollTimeoutRef.current) {
    clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  const scrollToSelected = (index: number) => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const card = container.children[index] as HTMLElement;
      if (card) {
        const cardLeft = card.offsetLeft;
        const cardWidth = card.offsetWidth;
        const containerWidth = container.offsetWidth;
        const scrollPosition = cardLeft - containerWidth / 2 + cardWidth / 2;
        
        container.scrollTo({
          left: scrollPosition,
          behavior: 'smooth',
        });
      }
    }
  };

  useEffect(() => {
    const selectedIndex = options.findIndex(opt => opt.value === value);
    if (selectedIndex !== -1) {
      scrollToSelected(selectedIndex);
    }
  }, [value, options]);

  return (
    <div className="space-y-3">
      <label className="text-base font-medium flex items-center gap-2">
        {icon}
        {label}
      </label>
      
      <div className="relative">
        {/* Scrollable Container */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className={cn(
            "flex gap-4 overflow-x-auto scrollbar-hide pb-2 px-1",
            "scroll-smooth",
            "snap-x snap-mandatory",
            isScrolling && "scrollbar-visible"
          )}
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: 'transparent transparent',
          }}
        >
          {options.map((option, index) => {
            const isSelected = value === option.value;
            return (
              <Card
                key={option.value}
                onClick={() => onChange(option.value)}
                className={cn(
                  "flex-shrink-0 w-32 h-32 cursor-pointer transition-all duration-300",
                  "snap-center",
                  "border-2",
                  isSelected
                    ? "border-primary shadow-lg scale-105 bg-gradient-to-br from-primary/10 to-primary-blue/10"
                    : "border-border/40 hover:border-primary/50 hover:shadow-md",
                  "flex flex-col items-center justify-center gap-2 p-4",
                  "relative overflow-hidden group"
                )}
              >
                {/* Background Gradient */}
                <div
                  className={cn(
                    "absolute inset-0 transition-opacity duration-300",
                    isSelected ? "opacity-20" : "opacity-10 group-hover:opacity-15",
                    option.gradient
                  )}
                />
                
                {/* Selected Indicator */}
                {isSelected && (
                  <div className="absolute top-2 right-2">
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-4 h-4 text-primary-foreground" />
                    </div>
                  </div>
                )}

                {/* Icon/Emoji */}
                <div className="text-4xl relative z-10 transition-transform duration-300 group-hover:scale-110">
                  {option.icon}
                </div>

                {/* Label */}
                <span
                  className={cn(
                    "text-sm font-medium text-center relative z-10 transition-colors",
                    isSelected ? "text-primary" : "text-foreground"
                  )}
                >
                  {option.label}
                </span>
              </Card>
            );
          })}
        </div>

        {/* Gradient Fade Overlays */}
        <div className="absolute left-0 top-0 bottom-2 w-12 bg-gradient-to-r from-background to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-2 w-12 bg-gradient-to-l from-background to-transparent pointer-events-none" />
      </div>
    </div>
  );
};

export default VisualSelector;

