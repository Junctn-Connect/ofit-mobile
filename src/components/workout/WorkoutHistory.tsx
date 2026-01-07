import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, Dumbbell, RotateCcw, TrendingUp, Trophy, Target, BarChart3, Zap, Award, Flame, Play, Bookmark } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface WorkoutHistoryProps {
  onRestartWorkout: (workout: any) => void;
}

const WorkoutHistory = ({ onRestartWorkout }: WorkoutHistoryProps) => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [savedWorkouts, setSavedWorkouts] = useState<any[]>([]);
  const [completedWorkouts, setCompletedWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load workouts from database
  useEffect(() => {
    fetchWorkouts();
  }, [profile?.id]);

  const fetchWorkouts = async () => {
    if (!profile?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Fetch saved workouts (not completed yet)
      const { data: savedData, error: savedError } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', profile.id)
        .is('completed_at', null)
        .order('saved_at', { ascending: false });

      if (savedError) {
        console.error('Error fetching saved workouts:', savedError);
      } else {
        setSavedWorkouts(savedData || []);
      }

      // Fetch completed workouts
      const { data: completedData, error: completedError } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', profile.id)
        .not('completed_at', 'is', null)
        .order('completed_at', { ascending: false })
        .limit(20);

      if (completedError) {
        console.error('Error fetching completed workouts:', completedError);
      } else {
        setCompletedWorkouts(completedData || []);
      }
    } catch (error) {
      console.error('Exception fetching workouts:', error);
      toast({
        title: "Error",
        description: "Failed to load workouts. Please refresh the page.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStartSavedWorkout = (workout: any) => {
    // Convert saved workout format to ActiveWorkout format
    const workoutToStart = {
      style: workout.workout_type,
      duration: workout.duration_minutes,
      intensity: workout.difficulty,
      exercises: workout.exercises || [],
      rounds: 3, // Default rounds
    };
    onRestartWorkout(workoutToStart);
  };

  const mockHistory = [
    {
      id: 1,
      date: "2025-01-15",
      style: "CrossFit",
      duration: 45,
      intensity: "Intense",
      completed: true,
      exercises: 12,
      calories: 380,
      avgHeartRate: 155,
      personalRecords: ["Burpees: +2 reps"],
    },
    {
      id: 2,
      date: "2025-01-13",
      style: "HIIT",
      duration: 30,
      intensity: "Moderate",
      completed: true,
      exercises: 8,
      calories: 245,
      avgHeartRate: 148,
      personalRecords: [],
    },
    {
      id: 3,
      date: "2025-01-11",
      style: "Strength Training",
      duration: 60,
      intensity: "Intense",
      completed: true,
      exercises: 10,
      calories: 320,
      avgHeartRate: 142,
      personalRecords: ["Deadlift: 225lbs (PR!)"],
    },
  ];

  // Analytics data
  const analytics = {
    totalWorkouts: 47,
    totalMinutes: 2150,
    totalCalories: 12450,
    averageIntensity: 7.2,
    currentStreak: 12,
    longestStreak: 18,
    favoriteWorkout: "CrossFit",
    improvementRate: 15.3, // % improvement in performance
    consistencyScore: 85,
  };

  const achievements = [
    { id: 1, title: "First Workout", description: "Completed your first session", icon: "🎯", unlocked: true, date: "2024-12-01" },
    { id: 2, title: "Week Warrior", description: "7 workouts in a week", icon: "🔥", unlocked: true, date: "2024-12-15" },
    { id: 3, title: "Strength Master", description: "Lifted 500lbs total in one session", icon: "💪", unlocked: true, date: "2025-01-05" },
    { id: 4, title: "Consistency King", description: "30 days streak", icon: "👑", unlocked: false, progress: 12 },
    { id: 5, title: "Calorie Crusher", description: "Burn 1000 calories in one workout", icon: "⚡", unlocked: false, progress: 380 },
  ];

  const handleRestart = (workout: any) => {
    const restartWorkout = {
      ...workout,
      rounds: 3,
      exercises: [
        { name: "Burpees", reps: 15, duration: 60, rest: 30 },
        { name: "Push-ups", reps: 20, duration: 60, rest: 30 },
        { name: "Jump Squats", reps: 15, duration: 60, rest: 30 },
      ],
    };
    onRestartWorkout(restartWorkout);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-background/80">
            <Calendar className="w-6 h-6 text-[hsl(171,53%,56%)]" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-medium mb-2 text-foreground">Training Dashboard</h2>
            <p className="text-muted-foreground">
              Track your progress, celebrate achievements, and analyze your performance.
            </p>
          </div>
        </div>
      </Card>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 text-center bg-background border border-border/40 rounded-xl shadow-sm">
              <div className="text-3xl font-bold gradient-text">{analytics.totalWorkouts}</div>
              <div className="text-sm text-muted-foreground">Total Workouts</div>
            </Card>
            <Card className="p-4 text-center bg-background border border-border/40 rounded-xl shadow-sm">
              <div className="text-3xl font-bold gradient-text">{analytics.totalMinutes}</div>
              <div className="text-sm text-muted-foreground">Minutes Trained</div>
        </Card>
            <Card className="p-4 text-center bg-background border border-border/40 rounded-xl shadow-sm">
              <div className="text-3xl font-bold gradient-text">{analytics.totalCalories.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Calories Burned</div>
        </Card>
            <Card className="p-4 text-center bg-background border border-border/40 rounded-xl shadow-sm">
              <div className="text-3xl font-bold gradient-text">{analytics.currentStreak}</div>
              <div className="text-sm text-muted-foreground">Day Streak</div>
        </Card>
      </div>

          {/* Progress Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
              <h3 className="text-lg font-medium mb-4 flex items-center gap-2 text-foreground">
                <TrendingUp className="w-5 h-5" />
                Performance Trends
              </h3>
      <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Consistency Score</span>
                    <span>{analytics.consistencyScore}%</span>
                  </div>
                  <Progress value={analytics.consistencyScore} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Improvement Rate</span>
                    <span>+{analytics.improvementRate}%</span>
                  </div>
                  <Progress value={analytics.improvementRate * 6.67} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Average Intensity</span>
                    <span>{analytics.averageIntensity}/10</span>
                  </div>
                  <Progress value={analytics.averageIntensity * 10} className="h-2" />
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
              <h3 className="text-lg font-medium mb-4 flex items-center gap-2 text-foreground">
                <Trophy className="w-5 h-5" />
                Recent Achievements
              </h3>
              <div className="space-y-3">
                {achievements.filter(a => a.unlocked).slice(0, 3).map((achievement) => (
                  <div key={achievement.id} className="flex items-center gap-3">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <div className="font-medium text-sm">{achievement.title}</div>
                      <div className="text-xs text-muted-foreground">{achievement.description}</div>
                    </div>
                    <Badge variant="secondary" className="text-xs">New</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Recent Workouts */}
          <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
            <h3 className="text-lg font-medium mb-4 text-foreground">Recent Workouts</h3>
            <div className="space-y-3">
              {mockHistory.slice(0, 3).map((workout) => (
                <div key={workout.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Dumbbell className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium">{workout.style}</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(workout.date).toLocaleDateString()} • {workout.duration} min
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{workout.calories} cal</div>
                    <Badge variant="outline" className="text-xs">{workout.intensity}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-4">
          {/* Saved Workouts Section */}
          {savedWorkouts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-primary" />
                Saved Workouts
              </h3>
              {savedWorkouts.map((workout) => (
                <Card key={workout.id} className="p-6 bg-background border border-primary/20 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-medium text-foreground">{workout.workout_type}</h3>
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                          <Bookmark className="w-3 h-3 mr-1" />
                          Saved
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(workout.saved_at).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {workout.duration_minutes} min
                        </div>
                        <div className="flex items-center gap-1">
                          <Target className="w-4 h-4" />
                          {workout.difficulty}
                        </div>
                        {workout.exercises && Array.isArray(workout.exercises) && (
                          <div className="flex items-center gap-1">
                            <Dumbbell className="w-4 h-4" />
                            {workout.exercises.length} exercises
                          </div>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleStartSavedWorkout(workout)}
                      className="ml-4"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Workout
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Completed Workouts Section */}
          {completedWorkouts.length > 0 && (
            <div className="space-y-3 mt-6">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Trophy className="w-5 h-5 text-green-600" />
                Completed Workouts
              </h3>
              {completedWorkouts.map((workout) => (
                <Card key={workout.id} className="p-6 bg-background border border-border/40 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-medium text-foreground">{workout.workout_type}</h3>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Completed
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {workout.completed_at ? new Date(workout.completed_at).toLocaleDateString() : 'Unknown'}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {workout.duration_minutes} min
                        </div>
                        {workout.calories_burned && (
                          <div className="flex items-center gap-1">
                            <Flame className="w-4 h-4" />
                            {workout.calories_burned} cal
                          </div>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStartSavedWorkout(workout)}
                      className="ml-4"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Restart
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{workout.difficulty}</Badge>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8 text-muted-foreground">
              Loading workouts...
            </div>
          )}

          {/* Empty State */}
          {!loading && savedWorkouts.length === 0 && completedWorkouts.length === 0 && (
            <Card className="p-12 text-center bg-background border border-border/40 rounded-xl shadow-sm">
              <Dumbbell className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2 text-foreground">No Workouts Yet</h3>
              <p className="text-muted-foreground mb-4">
                Generate and save a workout to see it here
              </p>
            </Card>
          )}

          {/* Fallback to mock data if needed for demo */}
          {!loading && savedWorkouts.length === 0 && completedWorkouts.length === 0 && mockHistory.length > 0 && mockHistory.map((workout) => (
            <Card key={workout.id} className="p-6 bg-background border border-border/40 rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <h3 className="text-xl font-medium text-foreground">{workout.style}</h3>
                  {workout.completed && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Completed
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(workout.date).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {workout.duration} min
                  </div>
                  <div className="flex items-center gap-1">
                      <Flame className="w-4 h-4" />
                      {workout.calories} cal
                    </div>
                  </div>
                  {workout.personalRecords.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {workout.personalRecords.map((pr, idx) => (
                        <Badge key={idx} variant="default" className="text-xs">
                          🏆 {pr}
                        </Badge>
                      ))}
                </div>
                  )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRestart(workout)}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Restart
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{workout.intensity}</Badge>
                <Badge variant="outline">HR: {workout.avgHeartRate} bpm</Badge>
              </div>
            </Card>
          ))}
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
              <h3 className="text-lg font-medium mb-4 flex items-center gap-2 text-foreground">
                <BarChart3 className="w-5 h-5" />
                Workout Types
              </h3>
              <div className="h-64 flex items-center justify-center bg-muted/20 rounded-lg">
                <div className="text-center text-muted-foreground">
                  <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                  <p>Analytics chart will appear here</p>
                  <p className="text-sm">Most frequent: {analytics.favoriteWorkout}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
              <h3 className="text-lg font-medium mb-4 flex items-center gap-2 text-foreground">
                <Target className="w-5 h-5" />
                Performance Insights
              </h3>
              <div className="space-y-4">
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="font-medium text-green-800">Strength Improving</div>
                  <div className="text-sm text-green-600">Deadlift PR: +15lbs this month</div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="font-medium text-blue-800">Consistency Excellent</div>
                  <div className="text-sm text-blue-600">{analytics.consistencyScore}% score maintained</div>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <div className="font-medium text-yellow-800">Recovery Focus</div>
                  <div className="text-sm text-yellow-600">Consider adding rest days</div>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {achievements.map((achievement) => (
              <Card key={achievement.id} className={`p-6 bg-background border border-border/40 rounded-xl shadow-sm ${achievement.unlocked ? 'border-yellow-200 bg-yellow-50/50' : 'opacity-60'}`}>
                <div className="flex items-start gap-4">
                  <div className="text-3xl">{achievement.icon}</div>
                  <div className="flex-1">
                    <h3 className="font-medium mb-1 text-foreground">{achievement.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{achievement.description}</p>
                    {achievement.unlocked ? (
                      <Badge variant="default" className="bg-yellow-500">
                        <Award className="w-3 h-3 mr-1" />
                        Unlocked {achievement.date ? new Date(achievement.date).toLocaleDateString() : 'Recently'}
                      </Badge>
                    ) : (
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Progress</span>
                          <span>{achievement.progress || 0}/{achievement.title.includes('30 days') ? 30 : achievement.title.includes('1000') ? 1000 : 7}</span>
                        </div>
                        <Progress value={((achievement.progress || 0) / (achievement.title.includes('30 days') ? 30 : achievement.title.includes('1000') ? 1000 : 7)) * 100} className="h-2" />
                      </div>
                    )}
                  </div>
            </div>
          </Card>
        ))}
      </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WorkoutHistory;

