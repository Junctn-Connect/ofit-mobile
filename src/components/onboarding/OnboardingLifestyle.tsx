import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar, Moon, Utensils, Users } from "lucide-react";
import type { OnboardingData } from "@/app/onboarding/page";

interface OnboardingLifestyleProps {
  data: OnboardingData;
  onUpdate: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function OnboardingLifestyle({ data, onUpdate, onNext, onPrev }: OnboardingLifestyleProps) {
  const handleWorkScheduleChange = (schedule: string) => {
    onUpdate({ workSchedule: schedule });
  };

  const handleSleepPatternChange = (pattern: string) => {
    onUpdate({ sleepPattern: pattern });
  };

  const handleDietaryPreferenceToggle = (preference: string) => {
    const current = data.dietaryPreferences || [];
    const updated = current.includes(preference)
      ? current.filter(p => p !== preference)
      : [...current, preference];
    onUpdate({ dietaryPreferences: updated });
  };

  const handleAllergiesChange = (allergies: string) => {
    onUpdate({ allergies });
  };

  const handleCuisineToggle = (cuisine: string) => {
    const current = data.cuisinePreferences || [];
    const updated = current.includes(cuisine)
      ? current.filter(c => c !== cuisine)
      : [...current, cuisine];
    onUpdate({ cuisinePreferences: updated });
  };

  const handleStressChange = (stress: string) => {
    onUpdate({ stressLevel: stress });
  };

  const handleSocialSupportChange = (support: string) => {
    onUpdate({ socialSupport: support });
  };

  const handleNext = () => {
    onNext();
  };

  const dietaryOptions = [
    "Vegetarian", "Vegan", "Paleo", "Keto", "Mediterranean",
    "Low-Carb", "Gluten-Free", "Dairy-Free", "Halal", "Kosher"
  ];

  const cuisineOptions = [
    "Italian", "Mexican", "Asian", "Mediterranean", "American",
    "French", "Indian", "Thai", "Japanese", "Middle Eastern"
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="border-0 bg-gradient-to-br from-primary/5 to-primary-blue/5">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Lifestyle & Preferences</CardTitle>
          <p className="text-muted-foreground">
            Understanding your daily life helps us create realistic, sustainable plans
          </p>
        </CardHeader>
      </Card>

      {/* Schedule & Sleep */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Work Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={data.workSchedule} onValueChange={handleWorkScheduleChange}>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="9-5" id="9-5" />
                  <Label htmlFor="9-5" className="flex-1">
                    <div className="font-medium">9-5 Office Job</div>
                    <div className="text-sm text-muted-foreground">Standard business hours</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="shifts" id="shifts" />
                  <Label htmlFor="shifts" className="flex-1">
                    <div className="font-medium">Shift Work</div>
                    <div className="text-sm text-muted-foreground">Irregular hours</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="flexible" id="flexible" />
                  <Label htmlFor="flexible" className="flex-1">
                    <div className="font-medium">Flexible Schedule</div>
                    <div className="text-sm text-muted-foreground">Work from home or variable hours</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="student" id="student" />
                  <Label htmlFor="student" className="flex-1">
                    <div className="font-medium">Student</div>
                    <div className="text-sm text-muted-foreground">Classes and study schedule</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Moon className="w-5 h-5" />
              Sleep Pattern
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={data.sleepPattern} onValueChange={handleSleepPatternChange}>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="early-bird" id="early-bird" />
                  <Label htmlFor="early-bird" className="flex-1">
                    <div className="font-medium">Early Bird</div>
                    <div className="text-sm text-muted-foreground">Early to bed, early to rise</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="night-owl" id="night-owl" />
                  <Label htmlFor="night-owl" className="flex-1">
                    <div className="font-medium">Night Owl</div>
                    <div className="text-sm text-muted-foreground">Late nights, later mornings</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="irregular" id="irregular" />
                  <Label htmlFor="irregular" className="flex-1">
                    <div className="font-medium">Irregular</div>
                    <div className="text-sm text-muted-foreground">Varying sleep schedule</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>
      </div>

      {/* Dietary Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Utensils className="w-5 h-5" />
            Dietary Preferences & Restrictions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label className="text-sm font-medium mb-3 block">Dietary Preferences (select all that apply)</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {dietaryOptions.map((option) => (
                <div key={option} className="flex items-center space-x-2">
                  <Checkbox
                    id={option}
                    checked={data.dietaryPreferences?.includes(option) || false}
                    onCheckedChange={() => handleDietaryPreferenceToggle(option)}
                  />
                  <Label htmlFor={option} className="text-sm">{option}</Label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium mb-2 block">Allergies or Food Intolerances</Label>
            <Textarea
              placeholder="E.g., peanuts, dairy, gluten, shellfish..."
              value={data.allergies}
              onChange={(e) => handleAllergiesChange(e.target.value)}
              className="min-h-[80px] resize-none"
            />
          </div>

          <div>
            <Label className="text-sm font-medium mb-3 block">Favorite Cuisines (select all that apply)</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {cuisineOptions.map((cuisine) => (
                <div key={cuisine} className="flex items-center space-x-2">
                  <Checkbox
                    id={cuisine}
                    checked={data.cuisinePreferences?.includes(cuisine) || false}
                    onCheckedChange={() => handleCuisineToggle(cuisine)}
                  />
                  <Label htmlFor={cuisine} className="text-sm">{cuisine}</Label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stress & Social Support */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Stress Level</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={data.stressLevel} onValueChange={handleStressChange}>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="low" />
                  <Label htmlFor="low" className="flex-1">
                    <div className="font-medium">Low</div>
                    <div className="text-sm text-muted-foreground">Generally relaxed and balanced</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="moderate" id="moderate" />
                  <Label htmlFor="moderate" className="flex-1">
                    <div className="font-medium">Moderate</div>
                    <div className="text-sm text-muted-foreground">Some work/family stress</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="high" />
                  <Label htmlFor="high" className="flex-1">
                    <div className="font-medium">High</div>
                    <div className="text-sm text-muted-foreground">Significant daily stress</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Social Support
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={data.socialSupport} onValueChange={handleSocialSupportChange}>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="solo" id="solo" />
                  <Label htmlFor="solo" className="flex-1">
                    <div className="font-medium">Going Solo</div>
                    <div className="text-sm text-muted-foreground">Prefer independent fitness journey</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="partner" id="partner" />
                  <Label htmlFor="partner" className="flex-1">
                    <div className="font-medium">Workout Partner</div>
                    <div className="text-sm text-muted-foreground">Have a regular training buddy</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="group" id="group" />
                  <Label htmlFor="group" className="flex-1">
                    <div className="font-medium">Group Classes</div>
                    <div className="text-sm text-muted-foreground">Enjoy group fitness activities</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="online" id="online" />
                  <Label htmlFor="online" className="flex-1">
                    <div className="font-medium">Online Community</div>
                    <div className="text-sm text-muted-foreground">Active in fitness communities</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Back
        </Button>
        <Button
          onClick={handleNext}
          className="bg-gradient-to-r from-primary to-primary-blue"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
