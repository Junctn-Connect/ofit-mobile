import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Brain, Target, Calendar, Utensils, Dumbbell, Sparkles } from "lucide-react";
import type { OnboardingData } from "@/app/onboarding/page";

interface OnboardingPreviewProps {
  data: OnboardingData;
  onUpdate: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function OnboardingPreview({ data, onUpdate, onNext, onPrev }: OnboardingPreviewProps) {
  const generateAIName = () => {
    const names = ["Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley"];
    const name = names[Math.floor(Math.random() * names.length)];
    onUpdate({ aiCoachName: name });
  };

  const handleNameChange = (name: string) => {
    onUpdate({ preferredName: name });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="border-0 bg-gradient-to-br from-primary/5 to-primary-blue/5">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Meet Your AI Coach</CardTitle>
          <p className="text-muted-foreground">
            Based on your preferences, we've created a personalized AI companion just for you
          </p>
        </CardHeader>
      </Card>

      {/* AI Coach Introduction */}
      <Card className="text-center">
        <CardContent className="pt-8 pb-8">
          <Avatar className="w-24 h-24 mx-auto mb-4">
            <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-primary-blue text-white">
              {data.aiCoachName?.charAt(0) || "A"}
            </AvatarFallback>
          </Avatar>

          <h3 className="text-2xl font-bold mb-2">
            {data.aiCoachName || "Your AI Coach"}
          </h3>

          <div className="flex justify-center gap-2 mb-4">
            <Badge variant="secondary">{data.coachingStyle} style</Badge>
            <Badge variant="secondary">{data.motivationStyle} motivation</Badge>
          </div>

          <div className="bg-muted/30 p-4 rounded-lg mb-6">
            <p className="text-muted-foreground italic">
              "Hi {data.preferredName || 'there'}! I'm {data.aiCoachName}, your personal AI fitness coach.
              Based on what you've shared, I can see you're committed to {data.primaryGoal} and have a {data.exerciseExperience} background.
              I'm excited to help you achieve your goals with {data.timeline} timeline. Let's crush this together! 💪"
            </p>
          </div>

          {!data.aiCoachName && (
            <Button onClick={generateAIName} variant="outline" className="mb-4">
              <Sparkles className="w-4 h-4 mr-2" />
              Generate AI Coach Name
            </Button>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">What should I call you?</label>
            <input
              type="text"
              placeholder="Your preferred name"
              value={data.preferredName}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
            />
          </div>
        </CardContent>
      </Card>

      {/* App Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Your Personalized Experience
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted/20 rounded-lg">
              <Dumbbell className="w-8 h-8 mx-auto mb-2 text-primary" />
              <div className="font-medium text-sm">Custom Workouts</div>
              <div className="text-xs text-muted-foreground mt-1">
                {data.equipmentAccess === "bodyweight-only" ? "Bodyweight focused" :
                 data.equipmentAccess === "full-gym" ? "Full gym access" :
                 "Home equipment optimized"}
              </div>
            </div>

            <div className="text-center p-4 bg-muted/20 rounded-lg">
              <Utensils className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <div className="font-medium text-sm">Smart Meal Plans</div>
              <div className="text-xs text-muted-foreground mt-1">
                {data.dietaryPreferences?.length > 0 ? `${data.dietaryPreferences.length} preferences` : "Personalized nutrition"}
              </div>
            </div>

            <div className="text-center p-4 bg-muted/20 rounded-lg">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <div className="font-medium text-sm">Schedule Integration</div>
              <div className="text-xs text-muted-foreground mt-1">
                {data.workSchedule === "9-5" ? "Business hours" :
                 data.workSchedule === "flexible" ? "Flexible timing" :
                 "Adapted schedule"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ready to Get Started?</CardTitle>
          <p className="text-sm text-muted-foreground">
            Here's what happens next in your OFit journey
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg">
              <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">1</div>
              <div>
                <div className="font-medium text-sm">Complete Profile Setup</div>
                <div className="text-xs text-muted-foreground">Add photos and connect with the community</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg">
              <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">2</div>
              <div>
                <div className="font-medium text-sm">Get Your First Workout</div>
                <div className="text-xs text-muted-foreground">AI-generated workout based on your preferences</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg">
              <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">3</div>
              <div>
                <div className="font-medium text-sm">Start Your Journey</div>
                <div className="text-xs text-muted-foreground">Access all OFit features and begin transforming</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Back
        </Button>
        <Button
          onClick={onNext}
          disabled={!data.aiCoachName || !data.preferredName}
          className="bg-gradient-to-r from-primary to-primary-blue"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
