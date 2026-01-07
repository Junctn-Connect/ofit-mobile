import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Users, Camera, Star, Trophy, Target } from "lucide-react";
import type { OnboardingData } from "@/app/onboarding/page";

interface OnboardingCommunityProps {
  data: OnboardingData;
  onUpdate: (updates: Partial<OnboardingData>) => void;
  onComplete: () => void;
  onPrev: () => void;
}

export default function OnboardingCommunity({ data, onUpdate, onComplete, onPrev }: OnboardingCommunityProps) {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpdate({ profilePhoto: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBioChange = (bio: string) => {
    onUpdate({ bio });
  };

  const handleInterestToggle = (interest: string) => {
    const current = data.interests || [];
    const updated = current.includes(interest)
      ? current.filter(i => i !== interest)
      : [...current, interest];
    onUpdate({ interests: updated });
  };

  const handleAmbassadorToggle = (ambassadorId: string) => {
    const current = data.ambassadorFollows || [];
    const updated = current.includes(ambassadorId)
      ? current.filter(a => a !== ambassadorId)
      : [...current, ambassadorId];
    onUpdate({ ambassadorFollows: updated });
  };

  const ambassadors = [
    {
      id: "sarah-fitness",
      name: "Sarah Chen",
      specialty: "Strength Training",
      followers: "45K",
      avatar: "SC"
    },
    {
      id: "mike-running",
      name: "Mike Rodriguez",
      specialty: "Marathon Training",
      followers: "32K",
      avatar: "MR"
    },
    {
      id: "emma-nutrition",
      name: "Emma Thompson",
      specialty: "Sports Nutrition",
      followers: "28K",
      avatar: "ET"
    }
  ];

  const interests = [
    "Weight Training", "Running", "Yoga", "HIIT", "Nutrition",
    "Bodybuilding", "CrossFit", "Marathon Training", "Powerlifting",
    "Calisthenics", "Swimming", "Cycling"
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="border-0 bg-gradient-to-br from-primary/5 to-primary-blue/5">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Join the Community</CardTitle>
          <p className="text-muted-foreground">
            Complete your profile and connect with fitness enthusiasts worldwide
          </p>
        </CardHeader>
      </Card>

      {/* Profile Photo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5" />
            Profile Photo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <Avatar className="w-20 h-20">
              <AvatarImage src={photoPreview || ""} />
              <AvatarFallback className="text-lg">
                {data.preferredName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <label htmlFor="photo-upload">
                <Button variant="outline" className="cursor-pointer">
                  <Camera className="w-4 h-4 mr-2" />
                  Upload Photo
                </Button>
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </label>
              <p className="text-sm text-muted-foreground mt-2">
                Optional: Add a profile photo to connect with the community
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bio */}
      <Card>
        <CardHeader>
          <CardTitle>Your Fitness Story</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Tell us about your fitness journey, goals, or what motivates you..."
            value={data.bio}
            onChange={(e) => handleBioChange(e.target.value)}
            className="min-h-[100px] resize-none"
          />
          <p className="text-sm text-muted-foreground mt-2">
            Share your story with the community (optional)
          </p>
        </CardContent>
      </Card>

      {/* Interests */}
      <Card>
        <CardHeader>
          <CardTitle>Fitness Interests</CardTitle>
          <p className="text-sm text-muted-foreground">
            Select areas that interest you most
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {interests.map((interest) => (
              <div key={interest} className="flex items-center space-x-2">
                <Checkbox
                  id={interest}
                  checked={data.interests?.includes(interest) || false}
                  onCheckedChange={() => handleInterestToggle(interest)}
                />
                <Label htmlFor={interest} className="text-sm">{interest}</Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Ambassador Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            Follow Fitness Ambassadors
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Get inspired by experienced fitness professionals
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {ambassadors.map((ambassador) => (
              <div key={ambassador.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{ambassador.avatar}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{ambassador.name}</div>
                    <div className="text-sm text-muted-foreground">{ambassador.specialty}</div>
                    <div className="text-xs text-muted-foreground">{ambassador.followers} followers</div>
                  </div>
                </div>
                <Checkbox
                  checked={data.ambassadorFollows?.includes(ambassador.id) || false}
                  onCheckedChange={() => handleAmbassadorToggle(ambassador.id)}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Welcome Message */}
      <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50">
        <CardContent className="pt-6 text-center">
          <Trophy className="w-12 h-12 mx-auto mb-4 text-green-600" />
          <h3 className="text-xl font-bold mb-2">You're All Set!</h3>
          <p className="text-muted-foreground mb-4">
            Welcome to the OFit community! Your personalized fitness journey begins now.
          </p>
          <div className="flex justify-center gap-2">
            <Badge variant="secondary">AI Coach: {data.aiCoachName}</Badge>
            <Badge variant="secondary">Goal: {data.primaryGoal}</Badge>
            <Badge variant="secondary">Timeline: {data.timeline}</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Back
        </Button>
        <Button
          onClick={onComplete}
          className="bg-gradient-to-r from-primary to-primary-blue"
        >
          <Target className="w-4 h-4 mr-2" />
          Start My Journey!
        </Button>
      </div>
    </div>
  );
}
