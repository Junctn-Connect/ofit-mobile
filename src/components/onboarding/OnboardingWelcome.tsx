import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Logo from "@/components/Logo";
import { Play, Users, Zap, Heart, Target, Sparkles } from "lucide-react";
import type { OnboardingData } from "@/app/onboarding/page";

interface OnboardingWelcomeProps {
  data: OnboardingData;
  onUpdate: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
}

export default function OnboardingWelcome({ data, onUpdate, onNext }: OnboardingWelcomeProps) {
  const handleStart = () => {
    onUpdate({ hasSeenWelcome: true });
    onNext();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Hero Section */}
      <Card className="border-0 bg-gradient-to-br from-primary/10 to-primary-blue/5">
        <CardContent className="pt-8 pb-8 text-center space-y-6">
          <div className="flex justify-center">
            <Logo size="xl" />
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-bold gradient-text">
              Welcome to OFit
            </h1>
            <p className="text-xl text-muted-foreground">
              Elevate your energy. Expand your potential.
            </p>
            <p className="text-lg text-muted-foreground max-w-lg mx-auto">
              Your AI-powered fitness companion that learns you better than you know yourself.
              Let's create your personalized fitness journey together.
            </p>
          </div>

          {/* Video Preview */}
          <div className="bg-muted/50 rounded-lg p-6 max-w-md mx-auto">
            <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary-blue/20 rounded-lg flex items-center justify-center mb-3">
              <Button variant="secondary" className="gap-2">
                <Play className="w-4 h-4" />
                Watch 30s Intro
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              See how AI transforms fitness experiences
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Value Propositions */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-0 bg-gradient-to-br from-accent-mint/10 to-accent-mint/5">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-accent-mint/20 rounded-lg">
                <Zap className="w-6 h-6 text-[hsl(171,53%,56%)]" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-2">AI-Powered Personalization</h3>
                <p className="text-sm text-muted-foreground">
                  Workouts and meals tailored to your unique preferences, schedule, and goals.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-accent-lavender/10 to-accent-lavender/5">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-accent-lavender/20 rounded-lg">
                <Target className="w-6 h-6 text-[hsl(265,68%,68%)]" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-2">Smart Progress Tracking</h3>
                <p className="text-sm text-muted-foreground">
                  Advanced analytics and AI insights to optimize your fitness journey.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-primary/5 to-primary-blue/5">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-2">Community Support</h3>
                <p className="text-sm text-muted-foreground">
                  Connect with like-minded individuals and certified fitness ambassadors.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-pink-50 to-rose-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-pink-100 rounded-lg">
                <Heart className="w-6 h-6 text-pink-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-2">Holistic Approach</h3>
                <p className="text-sm text-muted-foreground">
                  Complete nutrition guidance, recovery tracking, and mental wellness support.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Social Proof */}
      <Card className="border-0 bg-gradient-to-br from-yellow-50 to-amber-50">
        <CardContent className="p-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Users className="w-5 h-5 text-yellow-600" />
            <span className="font-semibold text-yellow-800">Join 10,000+ Fitness Enthusiasts</span>
          </div>

          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-2xl font-bold text-yellow-600 mb-1">94%</div>
              <div className="text-yellow-700">Report improved energy levels</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-600 mb-1">87%</div>
              <div className="text-yellow-700">Achieved their fitness goals</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-600 mb-1">4.9★</div>
              <div className="text-yellow-700">Average user satisfaction</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Testimonials Preview */}
      <Card className="border-0">
        <CardContent className="p-6">
          <div className="text-center mb-6">
            <h3 className="font-semibold mb-2">What Our Community Says</h3>
            <div className="flex justify-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <Sparkles key={i} className="w-4 h-4 text-yellow-400 fill-current" />
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-muted/30 rounded-lg">
              <p className="text-sm italic mb-2">
                "OFit's AI understands my schedule and energy patterns better than I do. My consistency has never been better!"
              </p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-xs font-semibold">SM</span>
                </div>
                <div>
                  <div className="text-sm font-medium">Sarah M.</div>
                  <div className="text-xs text-muted-foreground">Lost 25lbs in 4 months</div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-muted/30 rounded-lg">
              <p className="text-sm italic mb-2">
                "The meal planning is incredible. Everything is perfectly portioned and I never feel hungry or deprived."
              </p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-xs font-semibold">MJ</span>
                </div>
                <div>
                  <div className="text-sm font-medium">Mike J.</div>
                  <div className="text-xs text-muted-foreground">Gained 12lbs muscle</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Start Button */}
      <div className="text-center">
        <Button
          onClick={handleStart}
          size="lg"
          className="bg-gradient-to-r from-primary to-primary-blue hover:opacity-90 px-8 py-3 text-lg"
        >
          <Sparkles className="w-5 h-5 mr-2" />
          Start Your Journey
        </Button>
        <p className="text-sm text-muted-foreground mt-2">
          Takes about 15-20 minutes to set up your personalized experience
        </p>
      </div>
    </div>
  );
}
