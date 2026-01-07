import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dumbbell, Clock, Target, AlertTriangle } from "lucide-react";
import type { OnboardingData } from "@/app/onboarding/page";

interface OnboardingFitnessProps {
  data: OnboardingData;
  onUpdate: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
  onPrev: () => void;
  step: number; // 1 for assessment, 2 for equipment/time
}

export default function OnboardingFitness({ data, onUpdate, onNext, onPrev, step }: OnboardingFitnessProps) {
  const handleActivityLevelChange = (level: string) => {
    onUpdate({ currentActivityLevel: level });
  };

  const handleExperienceChange = (experience: string) => {
    onUpdate({ exerciseExperience: experience });
  };

  const handleEquipmentChange = (equipment: string) => {
    onUpdate({ equipmentAccess: equipment });
  };

  const handleTimeChange = (time: string) => {
    onUpdate({ timeAvailability: time });
  };

  const handleInjuryChange = (injury: string) => {
    onUpdate({ injuryHistory: injury });
  };

  const handleNext = () => {
    if (step === 1) {
      if (data.currentActivityLevel && data.exerciseExperience) {
        onNext();
      }
    } else {
      if (data.equipmentAccess && data.timeAvailability) {
        onNext();
      }
    }
  };

  if (step === 1) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <Card className="border-0 bg-gradient-to-br from-primary/5 to-primary-blue/5">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Fitness Assessment</CardTitle>
            <p className="text-muted-foreground">
              Help us understand your current fitness level so we can create the perfect program
            </p>
          </CardHeader>
        </Card>

        {/* Current Activity Level */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Current Activity Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={data.currentActivityLevel} onValueChange={handleActivityLevelChange}>
              <div className="grid gap-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="sedentary" id="sedentary" />
                  <Label htmlFor="sedentary" className="flex-1">
                    <div className="font-medium">Sedentary</div>
                    <div className="text-sm text-muted-foreground">Little to no exercise, mostly desk job</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="lightly-active" id="lightly-active" />
                  <Label htmlFor="lightly-active" className="flex-1">
                    <div className="font-medium">Lightly Active</div>
                    <div className="text-sm text-muted-foreground">Light exercise 1-3 days/week</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="moderately-active" id="moderately-active" />
                  <Label htmlFor="moderately-active" className="flex-1">
                    <div className="font-medium">Moderately Active</div>
                    <div className="text-sm text-muted-foreground">Moderate exercise 3-5 days/week</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="very-active" id="very-active" />
                  <Label htmlFor="very-active" className="flex-1">
                    <div className="font-medium">Very Active</div>
                    <div className="text-sm text-muted-foreground">Hard exercise 6-7 days/week</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="extremely-active" id="extremely-active" />
                  <Label htmlFor="extremely-active" className="flex-1">
                    <div className="font-medium">Extremely Active</div>
                    <div className="text-sm text-muted-foreground">Very hard exercise, physical job, or 2x training</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Exercise Experience */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5" />
              Exercise Experience
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={data.exerciseExperience} onValueChange={handleExperienceChange}>
              <div className="grid gap-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="beginner" id="beginner" />
                  <Label htmlFor="beginner" className="flex-1">
                    <div className="font-medium">Beginner</div>
                    <div className="text-sm text-muted-foreground">New to exercise or returning after a long break</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="intermediate" id="intermediate" />
                  <Label htmlFor="intermediate" className="flex-1">
                    <div className="font-medium">Intermediate</div>
                    <div className="text-sm text-muted-foreground">Regular exercise for 6+ months, good form</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="advanced" id="advanced" />
                  <Label htmlFor="advanced" className="flex-1">
                    <div className="font-medium">Advanced</div>
                    <div className="text-sm text-muted-foreground">Experienced lifter, understands programming</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={onPrev}>
            Back
          </Button>
          <Button
            onClick={handleNext}
            disabled={!data.currentActivityLevel || !data.exerciseExperience}
            className="bg-gradient-to-r from-primary to-primary-blue"
          >
            Continue
          </Button>
        </div>
      </div>
    );
  }

  // Step 2: Equipment and Time
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="border-0 bg-gradient-to-br from-primary/5 to-primary-blue/5">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Equipment & Schedule</CardTitle>
          <p className="text-muted-foreground">
            Tell us about your available equipment and time so we can create realistic plans
          </p>
        </CardHeader>
      </Card>

      {/* Equipment Access */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5" />
            Available Equipment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={data.equipmentAccess} onValueChange={handleEquipmentChange}>
            <div className="grid gap-3">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="bodyweight-only" id="bodyweight-only" />
                <Label htmlFor="bodyweight-only" className="flex-1">
                  <div className="font-medium">Bodyweight Only</div>
                  <div className="text-sm text-muted-foreground">No equipment, just bodyweight exercises</div>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="basic-home" id="basic-home" />
                <Label htmlFor="basic-home" className="flex-1">
                  <div className="font-medium">Basic Home Setup</div>
                  <div className="text-sm text-muted-foreground">Dumbbells, resistance bands, or home equipment</div>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="full-gym" id="full-gym" />
                <Label htmlFor="full-gym" className="flex-1">
                  <div className="font-medium">Full Gym Access</div>
                  <div className="text-sm text-muted-foreground">Commercial gym with all equipment</div>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="flexible" id="flexible" />
                <Label htmlFor="flexible" className="flex-1">
                  <div className="font-medium">Flexible Access</div>
                  <div className="text-sm text-muted-foreground">Mix of home and gym equipment</div>
                </Label>
              </div>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Time Availability */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Time Availability
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={data.timeAvailability} onValueChange={handleTimeChange}>
            <div className="grid gap-3">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="30-min" id="30-min" />
                <Label htmlFor="30-min" className="flex-1">
                  <div className="font-medium">30 minutes/day</div>
                  <div className="text-sm text-muted-foreground">Quick, efficient workouts</div>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="45-60-min" id="45-60-min" />
                <Label htmlFor="45-60-min" className="flex-1">
                  <div className="font-medium">45-60 minutes/day</div>
                  <div className="text-sm text-muted-foreground">Standard workout duration</div>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="60-90-min" id="60-90-min" />
                <Label htmlFor="60-90-min" className="flex-1">
                  <div className="font-medium">60-90 minutes/day</div>
                  <div className="text-sm text-muted-foreground">Extended training sessions</div>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="flexible" id="time-flexible" />
                <Label htmlFor="time-flexible" className="flex-1">
                  <div className="font-medium">Flexible Schedule</div>
                  <div className="text-sm text-muted-foreground">Varying session lengths</div>
                </Label>
              </div>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Injury History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Injury History (Optional)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Any past injuries, surgeries, or areas we should be careful with? This helps us create safer workouts."
            value={data.injuryHistory}
            onChange={(e) => handleInjuryChange(e.target.value)}
            className="min-h-[100px] resize-none"
          />
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!data.equipmentAccess || !data.timeAvailability}
          className="bg-gradient-to-r from-primary to-primary-blue"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
