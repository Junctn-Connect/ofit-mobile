'use client';

import { Trophy, Users } from "lucide-react";
import { useRouter } from "../../hooks/useRouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";

export function CommunityActivityFeed() {
  const router = useRouter();
  const { toast } = useToast();

  return (
    <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
      <h2 className="text-xl font-medium mb-6 flex items-center gap-2 text-foreground">
        <Users className="w-5 h-5 text-primary" />
        Community Feed
      </h2>
      <div className="space-y-4">
        {/* Active Challenge */}
        <Card className="p-4 bg-background border border-border/40 rounded-xl shadow-sm">
          <div className="flex items-start gap-3">
            <Trophy className="w-6 h-6 text-blue-600 mt-1" />
            <div className="flex-1">
              <h3 className="font-medium text-foreground">30-Day Push-up Challenge</h3>
              <p className="text-sm text-muted-foreground mb-2">You're ranked #47 out of 1,247 participants!</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progress: 18/30 days</span>
                <Button
                  size="sm"
                  onClick={() => router.push('/workout?tab=history')}
                >
                  View Challenge
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Recent Activity */}
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-green-100 text-green-800 text-xs">SM</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-sm">
                <span className="font-medium">Sarah M.</span> just completed a 45-minute HIIT workout
                <span className="text-muted-foreground"> • 2h ago</span>
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => {
                    toast({
                      title: "Liked!",
                      description: "You liked Sarah's workout post.",
                    });
                  }}
                >
                  👍 12
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => {
                    toast({
                      title: "Reply Feature",
                      description: "Community replies and messaging coming soon!",
                    });
                  }}
                >
                  💬 Reply
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-purple-100 text-purple-800 text-xs">MJ</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-sm">
                <span className="font-medium">Mike J.</span> hit a new PR: 225lbs deadlift!
                <span className="text-muted-foreground"> • 4h ago</span>
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => {
                    toast({
                      title: "Celebrated!",
                      description: "You celebrated Mike's new PR!",
                    });
                  }}
                >
                  🎉 8
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => {
                    toast({
                      title: "Reply Feature",
                      description: "Community replies and messaging coming soon!",
                    });
                  }}
                >
                  💬 Reply
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-orange-100 text-orange-800 text-xs">AJ</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-sm">
                <span className="font-medium">Alex J.</span> shared a recipe: "Protein-packed overnight oats"
                <span className="text-muted-foreground"> • 6h ago</span>
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => {
                    toast({
                      title: "Recipe Viewed!",
                      description: "You checked out Alex's protein oats recipe.",
                    });
                  }}
                >
                  👀 15
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => {
                    toast({
                      title: "Reply Feature",
                      description: "Community replies and messaging coming soon!",
                    });
                  }}
                >
                  💬 Reply
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Social Proof */}
        <Card className="p-4 bg-background border border-border/40 rounded-xl shadow-sm">
          <div className="text-center">
            <h4 className="font-semibold text-green-800 mb-2">🏆 Community Highlights</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-xl font-bold text-green-600">3</div>
                <div className="text-green-700">Friends completed workouts today</div>
              </div>
              <div>
                <div className="text-xl font-bold text-green-600">47</div>
                <div className="text-green-700">Your challenge ranking</div>
              </div>
              <div>
                <div className="text-xl font-bold text-green-600">12</div>
                <div className="text-green-700">People reacted to your posts</div>
              </div>
            </div>
            <Button
              className="w-full mt-4 bg-green-600 hover:bg-green-700"
              onClick={() => {
                toast({
                  title: "Community Feature",
                  description: "Full community features coming soon! Stay tuned for social challenges and leaderboards.",
                });
              }}
            >
              View Full Community
            </Button>
          </div>
        </Card>
      </div>
    </Card>
  );
}
