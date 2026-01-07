import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Search, Dumbbell, Heart, Zap, Target, Play, TrendingUp, AlertTriangle, Star, Bookmark, Clock, Calendar as CalendarIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ExerciseLibraryProps {
  onStartWorkout?: (workout: any) => void;
}

const ExerciseLibrary = ({ onStartWorkout }: ExerciseLibraryProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const { profile } = useAuth();
  const { toast } = useToast();
  const [savedWorkouts, setSavedWorkouts] = useState<any[]>([]);
  const [loadingWorkouts, setLoadingWorkouts] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [workoutToSchedule, setWorkoutToSchedule] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>("09:00");

  // Load saved workouts
  useEffect(() => {
    if (profile?.id && onStartWorkout) {
      fetchSavedWorkouts();
    }
  }, [profile?.id, onStartWorkout]);

  const fetchSavedWorkouts = async () => {
    if (!profile?.id) return;

    try {
      setLoadingWorkouts(true);
      const { data, error } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', profile.id)
        .is('completed_at', null)
        .order('saved_at', { ascending: false })
        .limit(5);

      if (error) {
        // Try to extract error message from Supabase error object
        let errorMessage = 'Unknown error';
        try {
          const errorJson = JSON.parse(JSON.stringify(error));
          errorMessage = errorJson.message || errorJson.details || errorMessage;
        } catch (e) {
          // If JSON parsing fails, try direct access
          errorMessage = (error as any)?.message || 'Failed to fetch saved workouts';
        }
        console.error('Error fetching saved workouts:', errorMessage);
        // Don't show toast for fetch errors - just log silently
      } else {
        setSavedWorkouts(data || []);
      }
    } catch (error) {
      console.error('Exception fetching saved workouts:', error);
    } finally {
      setLoadingWorkouts(false);
    }
  };

  const handleStartSavedWorkout = (workout: any) => {
    if (!onStartWorkout) return;
    
    const workoutToStart = {
      style: workout.workout_type,
      duration: workout.duration_minutes,
      intensity: workout.difficulty,
      exercises: workout.exercises || [],
      rounds: 3,
      id: workout.id, // Preserve workout ID for completion tracking
    };
    onStartWorkout(workoutToStart);
  };

  const handleScheduleWorkout = (workout: any) => {
    setWorkoutToSchedule(workout);
    // Set default date/time based on current saved_at if available
    if (workout.saved_at) {
      const savedDate = new Date(workout.saved_at);
      setSelectedDate(savedDate);
      const hours = savedDate.getHours().toString().padStart(2, '0');
      const minutes = savedDate.getMinutes().toString().padStart(2, '0');
      setSelectedTime(`${hours}:${minutes}`);
    } else {
      setSelectedDate(new Date());
      setSelectedTime("09:00");
    }
    setShowScheduleDialog(true);
  };

  const handleSaveSchedule = async () => {
    if (!workoutToSchedule || !selectedDate || !selectedTime || !profile?.id) return;

    try {
      // Combine date and time
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const scheduledDateTime = new Date(selectedDate);
      scheduledDateTime.setHours(hours, minutes, 0, 0);

      // Update workout in Supabase
      const { error } = await supabase
        .from('workouts')
        .update({
          saved_at: scheduledDateTime.toISOString(),
        })
        .eq('id', workoutToSchedule.id)
        .eq('user_id', profile.id);

      if (error) {
        console.error('Error scheduling workout:', error);
        toast({
          title: "Error",
          description: "Failed to schedule workout. Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Workout Scheduled! ✅",
        description: `Your workout has been scheduled for ${scheduledDateTime.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric'
        })} at ${scheduledDateTime.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit'
        })}.`,
      });

      // Refresh saved workouts
      await fetchSavedWorkouts();
      setShowScheduleDialog(false);
      setWorkoutToSchedule(null);
    } catch (error) {
      console.error('Exception scheduling workout:', error);
      toast({
        title: "Error",
        description: "Failed to schedule workout. Please try again.",
        variant: "destructive",
      });
    }
  };

  const exercises = [
    {
      id: 1,
      name: "Burpees",
      category: "Cardio",
      difficulty: "Intermediate",
      equipment: "None",
      muscles: ["Full Body"],
      videoUrl: "https://example.com/burpees-demo.mp4",
      progression: [
        { level: "Beginner", name: "Step-back Burpee", description: "Step back instead of jumping" },
        { level: "Intermediate", name: "Standard Burpee", description: "Full jump and chest to ground" },
        { level: "Advanced", name: "Burpee Box Jump", description: "Add box jump at the top" }
      ],
      alternatives: ["Mountain Climbers", "Jumping Jacks"],
      tips: ["Keep core tight", "Land softly", "Breathe out on the jump"],
      commonMistakes: ["Not going low enough", "Rushing the movement"],
      personalBest: null
    },
    {
      id: 2,
      name: "Push-ups",
      category: "Strength",
      difficulty: "Beginner",
      equipment: "None",
      muscles: ["Chest", "Arms", "Shoulders"],
      videoUrl: "https://example.com/pushups-demo.mp4",
      progression: [
        { level: "Beginner", name: "Wall Push-ups", description: "Push against a wall" },
        { level: "Intermediate", name: "Knee Push-ups", description: "From knees position" },
        { level: "Advanced", name: "Diamond Push-ups", description: "Hands in diamond shape" }
      ],
      alternatives: ["Chest Press Machine", "Dumbbell Chest Press"],
      tips: ["Keep elbows at 45° angle", "Full range of motion", "Don't let hips sag"],
      commonMistakes: ["Flaring elbows", "Incomplete range"],
      personalBest: 25
    },
    {
      id: 3,
      name: "Squats",
      category: "Strength",
      difficulty: "Beginner",
      equipment: "None",
      muscles: ["Legs", "Glutes"],
      videoUrl: "https://example.com/squats-demo.mp4",
      progression: [
        { level: "Beginner", name: "Assisted Squats", description: "Hold onto something for balance" },
        { level: "Intermediate", name: "Bodyweight Squats", description: "Full depth bodyweight" },
        { level: "Advanced", name: "Jump Squats", description: "Add explosive jump" }
      ],
      alternatives: ["Leg Press", "Goblet Squats"],
      tips: ["Keep chest up", "Knees track over toes", "Go below parallel"],
      commonMistakes: ["Knees caving in", "Not going deep enough"],
      personalBest: 30
    },
    {
      id: 4,
      name: "Deadlifts",
      category: "Strength",
      difficulty: "Advanced",
      equipment: "Barbell",
      muscles: ["Back", "Legs", "Glutes"],
      videoUrl: "https://example.com/deadlifts-demo.mp4",
      progression: [
        { level: "Beginner", name: "Romanian Deadlift", description: "Hinge at hips, slight knee bend" },
        { level: "Intermediate", name: "Conventional Deadlift", description: "Full range of motion" },
        { level: "Advanced", name: "Sumo Deadlift", description: "Wide stance variation" }
      ],
      alternatives: ["Dumbbell Deadlift", "Trap Bar Deadlift"],
      tips: ["Keep back straight", "Drive through heels", "Engage lats"],
      commonMistakes: ["Rounded back", "Pulling with arms"],
      personalBest: 225
    },
    {
      id: 5,
      name: "Mountain Climbers",
      category: "Cardio",
      difficulty: "Intermediate",
      equipment: "None",
      muscles: ["Core", "Cardio"],
      videoUrl: "https://example.com/mountain-climbers-demo.mp4",
      progression: [
        { level: "Beginner", name: "Slow Mountain Climbers", description: "Slow, controlled movement" },
        { level: "Intermediate", name: "Standard Mountain Climbers", description: "Moderate pace" },
        { level: "Advanced", name: "Cross-body Mountain Climbers", description: "Cross hands over each other" }
      ],
      alternatives: ["Plank Jacks", "Bicycle Crunches"],
      tips: ["Keep hips low", "Alternate quickly", "Breathe steadily"],
      commonMistakes: ["Hips too high", "Moving too slowly"],
      personalBest: null
    },
    {
      id: 6,
      name: "Plank",
      category: "Core",
      difficulty: "Beginner",
      equipment: "None",
      muscles: ["Core", "Abs"],
      videoUrl: "https://example.com/plank-demo.mp4",
      progression: [
        { level: "Beginner", name: "Knee Plank", description: "From knees for support" },
        { level: "Intermediate", name: "Forearm Plank", description: "Full plank position" },
        { level: "Advanced", name: "Plank with Leg Lifts", description: "Lift one leg at a time" }
      ],
      alternatives: ["Russian Twists", "Bicycle Crunches"],
      tips: ["Keep body straight", "Engage core fully", "Don't hold breath"],
      commonMistakes: ["Sagging hips", "Raised shoulders"],
      personalBest: 120 // seconds
    },
  ];

  const filteredExercises = exercises.filter(
    (ex) =>
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categoryIcon = (category: string) => {
    switch (category) {
      case "Cardio":
        return <Heart className="w-4 h-4" />;
      case "Strength":
        return <Dumbbell className="w-4 h-4" />;
      case "Core":
        return <Target className="w-4 h-4" />;
      default:
        return <Zap className="w-4 h-4" />;
    }
  };

  const difficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-green-100 text-green-800";
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800";
      case "Advanced":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-background/80">
            <Dumbbell className="w-6 h-6 text-[hsl(265,68%,68%)]" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">Exercise Library</h2>
            <p className="text-muted-foreground">
              Browse our comprehensive exercise database with detailed instructions.
            </p>
          </div>
        </div>
      </Card>

      {/* Saved Workouts Section */}
      {onStartWorkout && savedWorkouts.length > 0 && (
        <Card className="p-6 bg-background border border-primary/20 rounded-xl shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Bookmark className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Your Saved Workouts</h3>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {savedWorkouts.map((workout) => (
              <Card key={workout.id} className="p-4 bg-background border border-border/40 rounded-lg hover:border-primary/30 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-foreground mb-1">{workout.workout_type}</h4>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mb-2">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {workout.duration_minutes} min
                      </div>
                      <div className="flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        {workout.difficulty}
                      </div>
                      {workout.exercises && Array.isArray(workout.exercises) && (
                        <div className="flex items-center gap-1">
                          <Dumbbell className="w-3 h-3" />
                          {workout.exercises.length} exercises
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Saved {new Date(workout.saved_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      onClick={() => handleStartSavedWorkout(workout)}
                      className="w-full min-w-[100px]"
                    >
                      <Play className="w-4 h-4 mr-1" />
                      Start
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleScheduleWorkout(workout)}
                      className="w-full min-w-[100px]"
                    >
                      <CalendarIcon className="w-4 h-4 mr-1" />
                      Schedule
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Card>
      )}

      {/* Schedule Workout Dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              Schedule Workout
            </DialogTitle>
            <DialogDescription>
              {workoutToSchedule && `Choose a date and time for your ${workoutToSchedule.workout_type} workout`}
            </DialogDescription>
          </DialogHeader>

          {workoutToSchedule && (
            <div className="space-y-6 py-4">
              {/* Workout Info Preview */}
              <Card className="p-3 bg-muted/50">
                <div className="space-y-1">
                  <div className="font-semibold">{workoutToSchedule.workout_type}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {workoutToSchedule.duration_minutes} min
                    </span>
                    <span className="flex items-center gap-1">
                      <Target className="w-3 h-3" />
                      {workoutToSchedule.difficulty}
                    </span>
                  </div>
                </div>
              </Card>

              {/* Date Picker */}
              <div className="space-y-2">
                <Label>Select Date</Label>
                <Calendar
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  className="rounded-md border"
                />
              </div>

              {/* Time Picker */}
              <div className="space-y-2">
                <Label htmlFor="time">Select Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full"
                />
              </div>

              {/* Preview */}
              {selectedDate && selectedTime && (
                <div className="p-3 bg-muted rounded-md text-sm">
                  <div className="font-medium mb-1">Scheduled for:</div>
                  <div className="text-muted-foreground">
                    {selectedDate.toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })} at {selectedTime}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowScheduleDialog(false);
                setWorkoutToSchedule(null);
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveSchedule}
              disabled={!selectedDate || !selectedTime || !workoutToSchedule}
              className="flex-1"
            >
              <CalendarIcon className="w-4 h-4 mr-2" />
              Save to Calendar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search exercises..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs by Category */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="strength">Strength</TabsTrigger>
          <TabsTrigger value="cardio">Cardio</TabsTrigger>
          <TabsTrigger value="core">Core</TabsTrigger>
          <TabsTrigger value="plyometric">Plyo</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-6">
          <ExerciseGrid exercises={filteredExercises} categoryIcon={categoryIcon} difficultyColor={difficultyColor} />
        </TabsContent>

        {["strength", "cardio", "core", "plyometric"].map((category) => (
          <TabsContent key={category} value={category} className="space-y-4 mt-6">
            <ExerciseGrid
              exercises={filteredExercises.filter(
                (ex) => ex.category.toLowerCase() === category
              )}
              categoryIcon={categoryIcon}
              difficultyColor={difficultyColor}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

const ExerciseGrid = ({ exercises, categoryIcon, difficultyColor }: any) => {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {exercises.map((exercise: any) => (
        <Dialog key={exercise.id}>
          <DialogTrigger asChild>
            <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="space-y-3">
            <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
              <h3 className="text-lg font-bold">{exercise.name}</h3>
                    {exercise.personalBest && (
                      <Badge variant="default" className="text-xs">
                        PR: {exercise.personalBest}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Bookmark className="w-4 h-4" />
                    </Button>
              <div className="flex items-center gap-1 text-primary">
                {categoryIcon(exercise.category)}
                    </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className={difficultyColor(exercise.difficulty)}>
                {exercise.difficulty}
              </Badge>
              <Badge variant="secondary">{exercise.category}</Badge>
              <Badge variant="outline">{exercise.equipment}</Badge>
            </div>

            <div className="text-sm text-muted-foreground">
              <span className="font-medium">Target: </span>
              {exercise.muscles.join(", ")}
            </div>

                {exercise.alternatives && exercise.alternatives.length > 0 && (
                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium">Alternatives: </span>
                    {exercise.alternatives.join(", ")}
                  </div>
                )}
              </div>
            </Card>
          </DialogTrigger>

          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <span>{exercise.name}</span>
                {exercise.personalBest && (
                  <Badge variant="default">PR: {exercise.personalBest}</Badge>
                )}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              {/* Video Demo */}
              <Card className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  Video Demonstration
                </h4>
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <Play className="w-12 h-12 mx-auto mb-2" />
                    <p>Video demo would play here</p>
                    <p className="text-sm">{exercise.videoUrl}</p>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Exercise Details */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Exercise Details</h4>
                  <div className="space-y-3">
                    <div>
                      <span className="font-medium">Category: </span>
                      {exercise.category}
                    </div>
                    <div>
                      <span className="font-medium">Difficulty: </span>
                      <Badge variant="outline" className={difficultyColor(exercise.difficulty)}>
                        {exercise.difficulty}
                      </Badge>
                    </div>
                    <div>
                      <span className="font-medium">Equipment: </span>
                      {exercise.equipment}
                    </div>
                    <div>
                      <span className="font-medium">Target Muscles: </span>
                      {exercise.muscles.join(", ")}
                    </div>
                  </div>
                </Card>

                {/* Progression Pathway */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Progression Pathway
                  </h4>
                  <div className="space-y-3">
                    {exercise.progression.map((level: any, idx: number) => (
                      <div key={idx} className="border-l-2 border-primary/20 pl-3">
                        <div className="font-medium text-sm">{level.level}: {level.name}</div>
                        <div className="text-xs text-muted-foreground">{level.description}</div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Tips and Common Mistakes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-4">
                  <h4 className="font-semibold mb-3 text-green-700">💡 Pro Tips</h4>
                  <ul className="space-y-2">
                    {exercise.tips.map((tip: string, idx: number) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="text-green-500 mt-1">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4">
                  <h4 className="font-semibold mb-3 text-red-700 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Common Mistakes
                  </h4>
                  <ul className="space-y-2">
                    {exercise.commonMistakes.map((mistake: string, idx: number) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        {mistake}
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>

              {/* Equipment Alternatives */}
              {exercise.alternatives && exercise.alternatives.length > 0 && (
                <Card className="p-4">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Dumbbell className="w-4 h-4" />
                    Equipment Alternatives
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {exercise.alternatives.map((alt: string, idx: number) => (
                      <Badge key={idx} variant="outline">{alt}</Badge>
                    ))}
                  </div>
                </Card>
              )}

              {/* AI Recommendations */}
              <Card className="p-4 bg-background border border-border/40 rounded-xl shadow-sm">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Star className="w-4 h-4 text-blue-600" />
                  AI Recommendations
                </h4>
                <div className="space-y-2 text-sm">
                  <p className="text-blue-800">
                    <strong>Based on your profile:</strong> This exercise aligns well with your {exercise.category.toLowerCase()} goals.
                  </p>
                  {exercise.personalBest && (
                    <p className="text-green-800">
                      <strong>Personal Best:</strong> You've achieved {exercise.personalBest} reps! Consider progressing to the next level.
                    </p>
                  )}
                  <p className="text-purple-800">
                    <strong>Next Session:</strong> Try 3 sets of 8-12 reps, focusing on slow eccentric movement.
                  </p>
          </div>
        </Card>
            </div>
          </DialogContent>
        </Dialog>
      ))}

      {exercises.length === 0 && (
        <div className="col-span-2 text-center py-12 text-muted-foreground">
          No exercises found matching your search.
        </div>
      )}
    </div>
  );
};

export default ExerciseLibrary;

