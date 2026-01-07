"use client";

import * as React from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowRight, X } from "lucide-react";
import Logo from "@/components/Logo";

interface OnboardingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

export function OnboardingDialog({ open, onOpenChange, onComplete }: OnboardingDialogProps) {
  const [step, setStep] = useState(1);

  const stepContent = [
    {
      title: "Welcome to OFit",
      description:
        "Your personalized fitness journey starts here. Let's set up your profile to create the perfect workout and nutrition plan for you.",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=450&fit=crop",
    },
    {
      title: "Personalized Workouts",
      description:
        "Get custom workout plans tailored to your goals, experience level, and available equipment. Whether you're at home or the gym, we've got you covered.",
      image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&h=450&fit=crop",
    },
    {
      title: "Smart Nutrition Planning",
      description:
        "Meal plans and shopping lists customized to your dietary preferences, allergies, and household size. Eat well, feel great.",
      image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&h=450&fit=crop",
    },
    {
      title: "Track Your Progress",
      description:
        "Monitor your fitness journey with detailed analytics, progress tracking, and AI-powered insights to keep you motivated.",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=450&fit=crop",
    },
  ];

  const totalSteps = stepContent.length;

  const handleContinue = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    setStep(1);
    onOpenChange(false);
    if (onComplete) {
      onComplete();
    }
  };

  const handleSkip = () => {
    setStep(1);
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/80 animate-in fade-in-0"
        onClick={handleSkip}
      />
      
      {/* Dialog Content */}
      <div className="relative z-[101] w-full max-w-[400px] mx-4 bg-background rounded-xl shadow-lg overflow-hidden animate-in fade-in-0 zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={handleSkip}
          className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-lg bg-background/80 backdrop-blur-sm hover:bg-muted transition-colors"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>

        {/* Image Section */}
        <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5">
          <img
            className="w-full h-full object-cover"
            src={stepContent[step - 1].image}
            alt={stepContent[step - 1].title}
            onError={(e) => {
              // Fallback to gradient if image fails to load
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
          <div className="absolute top-4 left-4">
            <Logo size="sm" />
          </div>
        </div>

        {/* Content Section */}
        <div className="space-y-6 px-6 pb-6 pt-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {stepContent[step - 1].title}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {stepContent[step - 1].description}
            </p>
          </div>

          {/* Step Indicators */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex justify-center space-x-1.5">
              {[...Array(totalSteps)].map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-all",
                    index + 1 === step 
                      ? "bg-primary w-6" 
                      : "bg-primary/20"
                  )}
                />
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 sm:justify-end">
              <Button
                type="button"
                variant="ghost"
                onClick={handleSkip}
                className="sm:order-1"
              >
                Skip
              </Button>
              {step < totalSteps ? (
                <Button
                  type="button"
                  onClick={handleContinue}
                  className="group sm:order-2"
                >
                  Next
                  <ArrowRight
                    className="-me-1 ms-2 opacity-60 transition-transform group-hover:translate-x-0.5"
                    size={16}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleComplete}
                  className="sm:order-2"
                >
                  Get Started
                  <ArrowRight
                    className="-me-1 ms-2 opacity-60"
                    size={16}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}





