import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Brain, MessageSquare, Heart, Target, Zap } from "lucide-react";
import type { OnboardingData } from "@/app/onboarding/page";

interface OnboardingAIProps {
  data: OnboardingData;
  onUpdate: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function OnboardingAI({ data, onUpdate, onNext, onPrev }: OnboardingAIProps) {
  const [currentScenario, setCurrentScenario] = useState(0);

  const scenarios = [
    {
      question: "If I suggested a 45-minute HIIT workout for tomorrow morning, how would you respond?",
      options: [
        { value: "excited", label: "Sounds great! I'm ready to crush it!", tone: "enthusiastic" },
        { value: "concerned", label: "45 minutes might be too much, can we make it 30?", tone: "cautious" },
        { value: "skeptical", label: "HIIT isn't really my thing, maybe something else?", tone: "selective" },
        { value: "flexible", label: "Whatever you think is best for my goals", tone: "trusting" }
      ]
    },
    {
      question: "You missed yesterday's workout. What's your preferred way to get back on track?",
      options: [
        { value: "strict", label: "I need to be held accountable - schedule it now", tone: "disciplined" },
        { value: "gentle", label: "That's okay, let's focus on today and move forward", tone: "forgiving" },
        { value: "analytical", label: "What caused the miss? Let's prevent it next time", tone: "analytical" },
        { value: "motivational", label: "No worries! Every champion has off days - let's make today amazing", tone: "motivational" }
      ]
    },
    {
      question: "How do you prefer to receive feedback on your form during workouts?",
      options: [
        { value: "technical", label: "Very specific: 'Keep elbows at 45° angle to your body'", tone: "technical" },
        { value: "encouraging", label: "Positive: 'Great job! Just a small adjustment on the elbows'", tone: "encouraging" },
        { value: "minimal", label: "Just tell me if something is wrong, I'll figure it out", tone: "independent" },
        { value: "conversational", label: "Like a friend: 'Hey, try tucking those elbows a bit more'", tone: "casual" }
      ]
    }
  ];

  const handleCoachingStyleChange = (style: string) => {
    onUpdate({ coachingStyle: style });
  };

  const handleMotivationChange = (style: string) => {
    onUpdate({ motivationStyle: style });
  };

  const handleFrequencyChange = (frequency: string) => {
    onUpdate({ feedbackFrequency: frequency });
  };

  const handleInteractionChange = (mode: string) => {
    onUpdate({ interactionMode: mode });
  };

  const handleScenarioResponse = (response: string) => {
    const updatedResponses = {
      ...data.sampleResponses,
      [currentScenario === 0 ? 'workoutSuggestion' :
       currentScenario === 1 ? 'mealSuggestion' :
       'motivationalMessage']: response
    };
    onUpdate({ sampleResponses: updatedResponses });

    if (currentScenario < scenarios.length - 1) {
      setCurrentScenario(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (data.coachingStyle && data.motivationStyle && data.feedbackFrequency && data.interactionMode) {
      onNext();
    }
  };

  const coachingStyles = [
    {
      id: "direct",
      title: "Direct & Straightforward",
      description: "No-nonsense approach with clear expectations",
      example: "\"Today's workout: 4 sets of squats. No excuses.\"",
      icon: Target
    },
    {
      id: "encouraging",
      title: "Encouraging & Supportive",
      description: "Positive reinforcement and motivation-focused",
      example: "\"You've got this! Let's crush these squats together! 💪\"",
      icon: Heart
    },
    {
      id: "technical",
      title: "Technical & Detailed",
      description: "Science-based explanations and form cues",
      example: "\"Research shows proper squat depth increases glute activation by 23%. Let's focus on that.\"",
      icon: Brain
    },
    {
      id: "gentle",
      title: "Gentle & Understanding",
      description: "Patient approach with flexibility for life",
      example: "\"If today feels tough, that's completely okay. How about we modify the workout?\"",
      icon: MessageSquare
    }
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="border-0 bg-gradient-to-br from-primary/5 to-primary-blue/5">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl flex items-center justify-center gap-2">
            <Brain className="w-6 h-6" />
            AI Personalization Training
          </CardTitle>
          <p className="text-muted-foreground">
            Help us understand how you like to be coached so your AI companion can support you perfectly
          </p>
        </CardHeader>
      </Card>

      {/* Coaching Style Preference */}
      <Card>
        <CardHeader>
          <CardTitle>Preferred Coaching Style</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={data.coachingStyle} onValueChange={handleCoachingStyleChange}>
            <div className="grid gap-4">
              {coachingStyles.map((style) => {
                const Icon = style.icon;
                return (
                  <div key={style.id} className="relative">
                    <RadioGroupItem
                      value={style.id}
                      id={style.id}
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor={style.id}
                      className={`flex items-start space-x-4 p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                        data.coachingStyle === style.id
                          ? 'border-primary bg-primary/5 shadow-md'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <div className="p-2 bg-muted/50 rounded-lg">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{style.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{style.description}</p>
                        <div className="text-xs bg-muted/30 p-2 rounded italic">
                          {style.example}
                        </div>
                      </div>
                    </Label>
                  </div>
                );
              })}
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Motivation & Communication */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Motivation Style</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={data.motivationStyle} onValueChange={handleMotivationChange}>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="accountability" id="accountability" />
                  <Label htmlFor="accountability" className="flex-1">
                    <div className="font-medium">Accountability Partner</div>
                    <div className="text-sm text-muted-foreground">Keep me on track with reminders</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cheerleader" id="cheerleader" />
                  <Label htmlFor="cheerleader" className="flex-1">
                    <div className="font-medium">Cheerleader</div>
                    <div className="text-sm text-muted-foreground">Motivate me with enthusiasm</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="data-driven" id="data-driven" />
                  <Label htmlFor="data-driven" className="flex-1">
                    <div className="font-medium">Data-Driven</div>
                    <div className="text-sm text-muted-foreground">Show me progress and analytics</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Communication Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Feedback Frequency</Label>
              <RadioGroup value={data.feedbackFrequency} onValueChange={handleFrequencyChange}>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="daily" id="daily" />
                    <Label htmlFor="daily" className="text-sm">Daily check-ins</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="weekly" id="weekly" />
                    <Label htmlFor="weekly" className="text-sm">Weekly summaries</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="as-needed" id="as-needed" />
                    <Label htmlFor="as-needed" className="text-sm">Only when needed</Label>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-sm font-medium mb-2 block">Interaction Style</Label>
              <RadioGroup value={data.interactionMode} onValueChange={handleInteractionChange}>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="text" id="text" />
                    <Label htmlFor="text" className="text-sm">Text-focused</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="voice" id="voice" />
                    <Label htmlFor="voice" className="text-sm">Voice responses preferred</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="mixed" id="mixed" />
                    <Label htmlFor="mixed" className="text-sm">Mix of both</Label>
                  </div>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scenario-Based Learning */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Learning Your Preferences
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Help us understand how you think by responding to these scenarios
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-muted/30 p-4 rounded-lg">
              <h4 className="font-medium mb-2">Scenario {currentScenario + 1} of {scenarios.length}</h4>
              <p className="text-sm mb-4">{scenarios[currentScenario].question}</p>

              <RadioGroup
                value={data.sampleResponses[
                  currentScenario === 0 ? 'workoutSuggestion' :
                  currentScenario === 1 ? 'mealSuggestion' :
                  'motivationalMessage'
                ]}
                onValueChange={handleScenarioResponse}
              >
                <div className="space-y-2">
                  {scenarios[currentScenario].options.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <RadioGroupItem value={option.value} id={`${currentScenario}-${option.value}`} />
                      <Label htmlFor={`${currentScenario}-${option.value}`} className="flex-1 text-sm">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Progress */}
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all"
                style={{ width: `${((currentScenario + 1) / scenarios.length) * 100}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground text-center">
              {currentScenario + 1} of {scenarios.length} scenarios completed
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!data.coachingStyle || !data.motivationStyle || !data.feedbackFrequency || !data.interactionMode}
          className="bg-gradient-to-r from-primary to-primary-blue"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
