import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Sparkles, Target, Users } from "lucide-react";

export default function OnboardingComplete() {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50">
        <CardContent className="pt-8 pb-8 text-center">
          <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-600" />
          <h1 className="text-3xl font-bold mb-2">Welcome to OFit!</h1>
          <p className="text-xl text-muted-foreground mb-6">
            Your personalized fitness journey starts now
          </p>

          <div className="flex justify-center gap-2 mb-6">
            <Badge variant="secondary" className="text-sm px-3 py-1">
              <Sparkles className="w-3 h-3 mr-1" />
              AI-Powered
            </Badge>
            <Badge variant="secondary" className="text-sm px-3 py-1">
              <Target className="w-3 h-3 mr-1" />
              Personalized
            </Badge>
            <Badge variant="secondary" className="text-sm px-3 py-1">
              <Users className="w-3 h-3 mr-1" />
              Community
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What's Next?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">1</div>
              <div>
                <div className="font-medium">Get Your First Workout</div>
                <div className="text-sm text-muted-foreground">AI-generated based on your preferences and goals</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white text-sm font-bold">2</div>
              <div>
                <div className="font-medium">Explore Your Dashboard</div>
                <div className="text-sm text-muted-foreground">Track progress, log meals, and view insights</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">3</div>
              <div>
                <div className="font-medium">Connect with Community</div>
                <div className="text-sm text-muted-foreground">Follow ambassadors and join fitness challenges</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <Button size="lg" className="bg-gradient-to-r from-primary to-primary-blue hover:opacity-90 px-8">
          <Target className="w-5 h-5 mr-2" />
          Let's Get Started!
        </Button>
      </div>
    </div>
  );
}
