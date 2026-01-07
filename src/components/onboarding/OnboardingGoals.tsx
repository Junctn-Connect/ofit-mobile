import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Target, TrendingUp, Heart, Zap, Award } from "lucide-react";
import type { OnboardingData } from "@/app/onboarding/page";

interface OnboardingGoalsProps {
  data: OnboardingData;
  onUpdate: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function OnboardingGoals({ data, onUpdate, onNext, onPrev }: OnboardingGoalsProps) {
  const handleGoalChange = (goal: string) => {
    onUpdate({ primaryGoal: goal });
  };

  const handleSpecificityChange = (specificity: string) => {
    onUpdate({ goalSpecificity: specificity });
  };

  const handleTimelineChange = (timeline: string) => {
    onUpdate({ timeline: timeline });
  };

  const handleMotivationChange = (motivation: string) => {
    onUpdate({ motivation: motivation });
  };

  const handleNext = () => {
    if (data.primaryGoal && data.timeline) {
      onNext();
    }
  };

  const goals = [
    {
      id: "weight-loss",
      title: "Weight Loss",
      description: "Lose fat and improve body composition",
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      id: "muscle-gain",
      title: "Muscle Gain",
      description: "Build strength and increase muscle mass",
      icon: Zap,
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      id: "strength",
      title: "Strength Training",
      description: "Improve overall strength and power",
      icon: Target,
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    },
    {
      id: "endurance",
      title: "Endurance",
      description: "Build stamina and cardiovascular fitness",
      icon: Heart,
      color: "text-red-600",
      bgColor: "bg-red-50"
    },
    {
      id: "health",
      title: "General Health",
      description: "Improve overall wellness and fitness",
      icon: Award,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50"
    }
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="border-0 bg-gradient-to-br from-primary/5 to-primary-blue/5">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">What's Your Primary Goal?</CardTitle>
          <p className="text-muted-foreground">
            This helps us personalize your workouts, meals, and AI recommendations
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <RadioGroup value={data.primaryGoal} onValueChange={handleGoalChange}>
            <div className="grid gap-4">
              {goals.map((goal) => {
                const Icon = goal.icon;
                return (
                  <div key={goal.id} className="relative">
                    <RadioGroupItem
                      value={goal.id}
                      id={goal.id}
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor={goal.id}
                      className={`flex items-center space-x-4 p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                        data.primaryGoal === goal.id
                          ? 'border-primary bg-primary/5 shadow-md'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <div className={`p-3 rounded-lg ${goal.bgColor}`}>
                        <Icon className={`w-6 h-6 ${goal.color}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{goal.title}</h3>
                        <p className="text-sm text-muted-foreground">{goal.description}</p>
                      </div>
                    </Label>
                  </div>
                );
              })}
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {data.primaryGoal && (
        <Card>
          <CardHeader>
            <CardTitle>Goal Specificity & Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Goal Specificity */}
            <div className="space-y-3">
              <Label className="text-base font-medium">How specific is your goal?</Label>
              <RadioGroup value={data.goalSpecificity} onValueChange={handleSpecificityChange}>
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="general" id="general" />
                    <Label htmlFor="general" className="flex-1">
                      <div className="font-medium">General</div>
                      <div className="text-sm text-muted-foreground">Improve overall fitness and health</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="specific" id="specific" />
                    <Label htmlFor="specific" className="flex-1">
                      <div className="font-medium">Specific Target</div>
                      <div className="text-sm text-muted-foreground">I have a specific measurement or number in mind</div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>

              {data.goalSpecificity === "specific" && (
                <Input
                  placeholder={`E.g., ${data.primaryGoal === "weight-loss" ? "Lose 20 pounds" :
                                        data.primaryGoal === "muscle-gain" ? "Gain 10 pounds of muscle" :
                                        data.primaryGoal === "strength" ? "Bench press 225 pounds" :
                                        "Run a 5K in under 25 minutes"}`}
                  value={data.goalSpecificity}
                  onChange={(e) => handleSpecificityChange(e.target.value)}
                />
              )}
            </div>

            {/* Timeline */}
            <div className="space-y-3">
              <Label className="text-base font-medium">What's your timeline?</Label>
              <RadioGroup value={data.timeline} onValueChange={handleTimelineChange}>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="3-months" id="3-months" />
                    <Label htmlFor="3-months" className="flex-1">
                      <div className="font-medium">3 Months</div>
                      <div className="text-sm text-muted-foreground">Focused, achievable</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="6-months" id="6-months" />
                    <Label htmlFor="6-months" className="flex-1">
                      <div className="font-medium">6 Months</div>
                      <div className="text-sm text-muted-foreground">Balanced progress</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="1-year" id="1-year" />
                    <Label htmlFor="1-year" className="flex-1">
                      <div className="font-medium">1 Year</div>
                      <div className="text-sm text-muted-foreground">Long-term transformation</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="ongoing" id="ongoing" />
                    <Label htmlFor="ongoing" className="flex-1">
                      <div className="font-medium">Ongoing</div>
                      <div className="text-sm text-muted-foreground">Lifestyle change</div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>

            {/* Motivation Context */}
            <div className="space-y-3">
              <Label className="text-base font-medium">What's motivating you? (Optional)</Label>
              <Select value={data.motivation} onValueChange={handleMotivationChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your main motivation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="health">Health & Wellness</SelectItem>
                  <SelectItem value="appearance">Physical Appearance</SelectItem>
                  <SelectItem value="strength">Build Strength</SelectItem>
                  <SelectItem value="endurance">Improve Endurance</SelectItem>
                  <SelectItem value="competition">Sports Competition</SelectItem>
                  <SelectItem value="social">Social Reasons</SelectItem>
                  <SelectItem value="stress">Stress Relief</SelectItem>
                  <SelectItem value="medical">Medical Reasons</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!data.primaryGoal || !data.timeline}
          className="bg-gradient-to-r from-primary to-primary-blue"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
