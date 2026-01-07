import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Clock, Flame, TrendingUp, Target, Heart, CheckCircle2 } from "lucide-react";
import CrossFitClock from "./CrossFitClock";

interface WorkoutCompleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  workoutData: {
    workout: any;
    duration: number; // in minutes
    totalElapsedTime: number; // in seconds
    performanceData: {
      averageHeartRate: number;
      caloriesBurned: number;
      formQuality: number;
      currentPRs: any[];
    };
    completedExercises: number;
    totalExercises: number;
    rounds: number;
    completedRounds: number;
    aiInsights?: {
      workoutQuality: string;
      recommendations: string[];
    };
  };
}

const WorkoutCompleteModal = ({ isOpen, onClose, workoutData }: WorkoutCompleteModalProps) => {
  const {
    workout,
    duration,
    totalElapsedTime,
    performanceData,
    completedExercises,
    totalExercises,
    rounds,
    completedRounds,
    aiInsights,
  } = workoutData;

  // Format time for display
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  const completionRate = Math.round((completedExercises / totalExercises) * 100);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-center flex items-center justify-center gap-3">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <span className="bg-gradient-to-r from-primary to-primary-blue bg-clip-text text-transparent">
              Workout Complete!
            </span>
            <Trophy className="w-8 h-8 text-yellow-500" />
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Total Time Display - CrossFit Clock Style */}
          <div className="flex justify-center">
            <div className="w-full max-w-md">
              <div className="text-center mb-2">
                <p className="text-sm text-muted-foreground uppercase tracking-wider">Total Time</p>
              </div>
              <CrossFitClock
                isActive={false}
                elapsedTime={totalElapsedTime}
                mode="stopwatch"
                color="blue"
                size="large"
              />
            </div>
          </div>

          {/* Main Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 text-center bg-gradient-to-br from-primary/10 to-primary-blue/10 border-primary/20">
              <Clock className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{duration}</p>
              <p className="text-xs text-muted-foreground">Minutes</p>
            </Card>

            <Card className="p-4 text-center bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/20">
              <Flame className="w-6 h-6 mx-auto mb-2 text-orange-500" />
              <p className="text-2xl font-bold">{performanceData.caloriesBurned}</p>
              <p className="text-xs text-muted-foreground">Calories</p>
            </Card>

            <Card className="p-4 text-center bg-gradient-to-br from-red-500/10 to-pink-500/10 border-red-500/20">
              <Heart className="w-6 h-6 mx-auto mb-2 text-red-500" />
              <p className="text-2xl font-bold">{performanceData.averageHeartRate}</p>
              <p className="text-xs text-muted-foreground">Avg BPM</p>
            </Card>

            <Card className="p-4 text-center bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20">
              <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">{completionRate}%</p>
              <p className="text-xs text-muted-foreground">Complete</p>
            </Card>
          </div>

          {/* Workout Details */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Workout Summary
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Workout Type:</span>
                  <Badge variant="secondary">{workout.style}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rounds:</span>
                  <span className="font-semibold">{completedRounds}/{rounds}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Exercises:</span>
                  <span className="font-semibold">{completedExercises}/{totalExercises}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Form Quality:</span>
                  <Badge
                    variant={
                      performanceData.formQuality > 80
                        ? "default"
                        : performanceData.formQuality > 60
                        ? "secondary"
                        : "destructive"
                    }
                  >
                    {performanceData.formQuality}%
                  </Badge>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Performance
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Workout Quality:</span>
                  <Badge
                    variant={
                      aiInsights?.workoutQuality === "Excellent"
                        ? "default"
                        : aiInsights?.workoutQuality === "Good"
                        ? "secondary"
                        : "destructive"
                    }
                  >
                    {aiInsights?.workoutQuality || "Good"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Time:</span>
                  <span className="font-semibold">{formatTime(totalElapsedTime)}</span>
                </div>
                {performanceData.currentPRs && performanceData.currentPRs.length > 0 && (
                  <div>
                    <span className="text-muted-foreground text-sm">Personal Records:</span>
                    <div className="mt-1 space-y-1">
                      {performanceData.currentPRs.map((pr: any, idx: number) => (
                        <Badge key={idx} variant="default" className="text-xs">
                          🏆 {pr}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* AI Insights */}
          {aiInsights && aiInsights.recommendations && aiInsights.recommendations.length > 0 && (
            <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary-blue/5 border-primary/20">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                AI Coach Recommendations
              </h3>
              <ul className="space-y-2">
                {aiInsights.recommendations.map((rec: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className="text-primary mt-1">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={onClose}
              className="flex-1 gradient-primary text-primary-foreground"
              size="lg"
            >
              Awesome! Let's Go
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WorkoutCompleteModal;












