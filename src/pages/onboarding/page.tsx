'use client';

import { useState, useEffect } from "react";
import { useRouter } from "../../hooks/useRouter";
import { useAuth } from "@/hooks/useAuth";
import OnboardingWelcome from "@/components/onboarding/OnboardingWelcome";
import OnboardingGoals from "@/components/onboarding/OnboardingGoals";
import OnboardingFitness from "@/components/onboarding/OnboardingFitness";
import OnboardingLifestyle from "@/components/onboarding/OnboardingLifestyle";
import OnboardingDevices from "@/components/onboarding/OnboardingDevices";
import OnboardingAI from "@/components/onboarding/OnboardingAI";
import OnboardingPreview from "@/components/onboarding/OnboardingPreview";
import OnboardingCommunity from "@/components/onboarding/OnboardingCommunity";
import OnboardingComplete from "@/components/onboarding/OnboardingComplete";

export interface OnboardingData {
  // Phase 1: Welcome
  hasSeenWelcome: boolean;

  // Phase 2: AI Foundation Setup
  primaryGoal: string;
  goalSpecificity: string;
  timeline: string;
  motivation: string;

  // Fitness Assessment
  currentActivityLevel: string;
  exerciseExperience: string;
  equipmentAccess: string;
  timeAvailability: string;
  injuryHistory: string;

  // Lifestyle Context
  workSchedule: string;
  sleepPattern: string;
  dietaryPreferences: string[];
  allergies: string;
  cuisinePreferences: string[];
  stressLevel: string;
  socialSupport: string;

  // Phase 3: Technical Integration
  wearableDevices: string[];
  notificationPreferences: {
    workoutReminders: boolean;
    mealReminders: boolean;
    progressUpdates: boolean;
    communityActivity: boolean;
  };
  cameraPermission: boolean;
  locationPermission: boolean;
  calendarPermission: boolean;

  // Phase 4: AI Personalization Training
  coachingStyle: string;
  motivationStyle: string;
  feedbackFrequency: string;
  interactionMode: string;
  sampleResponses: {
    workoutSuggestion: string;
    mealSuggestion: string;
    motivationalMessage: string;
  };

  // Phase 5: First Experience Preview
  aiCoachName: string;
  preferredName: string;

  // Phase 6: Community Connection
  profilePhoto: File | null;
  bio: string;
  interests: string[];
  ambassadorFollows: string[];
}

const TOTAL_PHASES = 6;
const STEPS_PER_PHASE = [1, 4, 1, 1, 1, 1]; // Steps in each phase

export default function Onboarding() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [currentPhase, setCurrentPhase] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    hasSeenWelcome: false,

    primaryGoal: "",
    goalSpecificity: "",
    timeline: "",
    motivation: "",

    currentActivityLevel: "",
    exerciseExperience: "",
    equipmentAccess: "",
    timeAvailability: "",
    injuryHistory: "",

    workSchedule: "",
    sleepPattern: "",
    dietaryPreferences: [],
    allergies: "",
    cuisinePreferences: [],
    stressLevel: "",
    socialSupport: "",

    wearableDevices: [],
    notificationPreferences: {
      workoutReminders: true,
      mealReminders: true,
      progressUpdates: true,
      communityActivity: false,
    },
    cameraPermission: false,
    locationPermission: false,
    calendarPermission: false,

    coachingStyle: "",
    motivationStyle: "",
    feedbackFrequency: "",
    interactionMode: "",
    sampleResponses: {
      workoutSuggestion: "",
      mealSuggestion: "",
      motivationalMessage: "",
    },

    aiCoachName: "",
    preferredName: "",

    profilePhoto: null,
    bio: "",
    interests: [],
    ambassadorFollows: [],
  });

  // Redirect if user is already onboarded or not authenticated
  useEffect(() => {
    if (!user) {
      router.push('/auth');
      return;
    }

    // Check if user has completed onboarding
    // For now, we'll consider them onboarded if they have a full_name
    if (profile?.full_name) {
      router.push('/dashboard');
      return;
    }
  }, [user, profile, router]);

  const updateOnboardingData = (updates: Partial<OnboardingData>) => {
    setOnboardingData(prev => ({ ...prev, ...updates }));
  };

  const nextStep = () => {
    const maxStepsInPhase = STEPS_PER_PHASE[currentPhase];

    if (currentStep < maxStepsInPhase - 1) {
      setCurrentStep(prev => prev + 1);
    } else if (currentPhase < TOTAL_PHASES - 1) {
      setCurrentPhase(prev => prev + 1);
      setCurrentStep(0);
    } else {
      // Onboarding complete
      handleOnboardingComplete();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    } else if (currentPhase > 0) {
      setCurrentPhase(prev => prev - 1);
      setCurrentStep(STEPS_PER_PHASE[currentPhase - 1] - 1);
    }
  };

  const goToPhase = (phase: number) => {
    setCurrentPhase(phase);
    setCurrentStep(0);
  };

  const handleOnboardingComplete = async () => {
    try {
      // Here we would save the onboarding data to the database
      // For now, we'll just redirect to dashboard
      router.push('/dashboard');
    } catch (error) {
      console.error('Error completing onboarding:', error);
    }
  };

  const getCurrentPhaseComponent = () => {
    switch (currentPhase) {
      case 0:
        return (
          <OnboardingWelcome
            data={onboardingData}
            onUpdate={updateOnboardingData}
            onNext={nextStep}
          />
        );
      case 1:
        switch (currentStep) {
          case 0:
            return (
              <OnboardingGoals
                data={onboardingData}
                onUpdate={updateOnboardingData}
                onNext={nextStep}
                onPrev={prevStep}
              />
            );
          case 1:
            return (
              <OnboardingFitness
                data={onboardingData}
                onUpdate={updateOnboardingData}
                onNext={nextStep}
                onPrev={prevStep}
                step={1}
              />
            );
          case 2:
            return (
              <OnboardingFitness
                data={onboardingData}
                onUpdate={updateOnboardingData}
                onNext={nextStep}
                onPrev={prevStep}
                step={2}
              />
            );
          case 3:
            return (
              <OnboardingLifestyle
                data={onboardingData}
                onUpdate={updateOnboardingData}
                onNext={nextStep}
                onPrev={prevStep}
              />
            );
          default:
            return null;
        }
      case 2:
        return (
          <OnboardingDevices
            data={onboardingData}
            onUpdate={updateOnboardingData}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 3:
        return (
          <OnboardingAI
            data={onboardingData}
            onUpdate={updateOnboardingData}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 4:
        return (
          <OnboardingPreview
            data={onboardingData}
            onUpdate={updateOnboardingData}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 5:
        return (
          <OnboardingCommunity
            data={onboardingData}
            onUpdate={updateOnboardingData}
            onComplete={handleOnboardingComplete}
            onPrev={prevStep}
          />
        );
      default:
        return null;
    }
  };

  const getTotalSteps = () => STEPS_PER_PHASE.reduce((acc, steps) => acc + steps, 0);
  const getCurrentStepNumber = () => {
    let totalSteps = 0;
    for (let i = 0; i < currentPhase; i++) {
      totalSteps += STEPS_PER_PHASE[i];
    }
    return totalSteps + currentStep + 1;
  };

  const progress = (getCurrentStepNumber() / getTotalSteps()) * 100;

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary-blue/5">
      {/* Progress Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="container max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">
              Step {getCurrentStepNumber()} of {getTotalSteps()}
            </span>
            <span className="text-sm font-medium text-primary">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-gradient-to-r from-primary to-primary-blue h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Phase Navigation */}
      <div className="bg-background/50 border-b">
        <div className="container max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-center space-x-4">
            {Array.from({ length: TOTAL_PHASES }, (_, i) => (
              <button
                key={i}
                onClick={() => goToPhase(i)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
                  i === currentPhase
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : i < currentPhase
                    ? 'bg-green-100 text-green-800'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${
                  i === currentPhase ? 'bg-primary-foreground' :
                  i < currentPhase ? 'bg-green-600' : 'bg-muted-foreground'
                }`} />
                <span className="text-xs font-medium">
                  {i === 0 && "Welcome"}
                  {i === 1 && "Foundation"}
                  {i === 2 && "Integration"}
                  {i === 3 && "AI Training"}
                  {i === 4 && "Preview"}
                  {i === 5 && "Community"}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container max-w-4xl mx-auto px-4 py-8">
        {getCurrentPhaseComponent()}
      </main>
    </div>
  );
}
