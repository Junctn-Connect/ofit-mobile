import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, SkipForward, X, Check, Brain, Target, Flame, TrendingUp, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import CrossFitClock from "./CrossFitClock";
import WorkoutCompleteModal from "./WorkoutCompleteModal";

interface ActiveWorkoutProps {
  workout: any;
  onComplete: () => void;
  onExit: () => void;
}

const ActiveWorkout = ({ workout, onComplete, onExit }: ActiveWorkoutProps) => {
  const { toast } = useToast();
  const { profile } = useAuth();
  const [currentRound, setCurrentRound] = useState(1);
  const [currentExercise, setCurrentExercise] = useState(0);
  const [currentSet, setCurrentSet] = useState(1); // Track current set for the exercise
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(workout.exercises[0]?.duration || 60);
  const [isRest, setIsRest] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<number[]>([]);
  const [workoutStartTime] = useState(new Date());
  const [totalElapsedTime, setTotalElapsedTime] = useState(0);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completedWorkoutData, setCompletedWorkoutData] = useState<any>(null);
  const [performanceData, setPerformanceData] = useState({
    averageHeartRate: 0,
    caloriesBurned: 0,
    formQuality: 85, // Simulated form quality percentage
    currentPRs: [],
  });
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);

  // Calculate total exercises - use what n8n actually returns
  // n8n parsing creates exercise entries for each exercise/set, so just count them directly
  const totalExercises = workout.exercises?.length || 0;
  
  // Calculate completed count - use actual exercise index from n8n output
  // Since n8n creates separate entries for each exercise/set, we just count by index
  const completedCount = Math.min(currentExercise + (isRest ? 1 : 0), totalExercises);
  const progress = totalExercises > 0 ? Math.min(100, (completedCount / totalExercises) * 100) : 0;

  // Simulate AI performance analysis
  useEffect(() => {
    if (isActive && !isRest) {
      const interval = setInterval(() => {
        // Simulate heart rate and calorie tracking
        setPerformanceData(prev => ({
          ...prev,
          averageHeartRate: Math.floor(140 + Math.random() * 40),
          caloriesBurned: Math.floor((Date.now() - workoutStartTime.getTime()) / 1000 / 60 * 8),
        }));

        // Generate AI suggestions based on performance
        const suggestions = [];
        if (performanceData.formQuality < 70) {
          suggestions.push("Focus on form - slow down and check your posture");
        }
        if (currentRound > 1 && completedCount > totalExercises * 0.7) {
          suggestions.push("You're crushing it! Consider increasing intensity next time");
        }
        if (performanceData.averageHeartRate > 170) {
          suggestions.push("High heart rate detected - take deeper breaths");
        }
        setAiSuggestions(suggestions);
      }, 10000); // Update every 10 seconds

      return () => clearInterval(interval);
    }
  }, [isActive, isRest, currentRound, completedCount, totalExercises, performanceData.formQuality, performanceData.averageHeartRate, workoutStartTime]);

  const handleWorkoutComplete = useCallback(async () => {
    const workoutEndTime = new Date();
    const actualDuration = Math.round((workoutEndTime.getTime() - workoutStartTime.getTime()) / 1000 / 60); // Duration in minutes

    // Final performance summary
    const finalPerformance = {
      ...workout,
      duration: actualDuration,
      completedAt: workoutEndTime.toISOString(),
      performanceData,
      totalElapsedTime,
      completedExercises: completedExercises.length,
      totalExercises,
      rounds: workout.rounds,
      completedRounds: currentRound,
      aiInsights: {
        workoutQuality: performanceData.formQuality > 80 ? "Excellent" : performanceData.formQuality > 60 ? "Good" : "Needs improvement",
        recommendations: [
          "Great job completing the workout!",
          performanceData.formQuality > 80 ? "Your form was excellent throughout" : "Consider reviewing form on challenging exercises",
          "Next workout: Try increasing intensity by 10%",
        ],
      },
    };

    // Save workout to localStorage
    try {
      const savedWorkouts = JSON.parse(localStorage.getItem('workoutHistory') || '[]');
      const workoutToSave = {
        id: Date.now(),
        date: workoutEndTime.toISOString().split('T')[0],
        style: workout.style,
        duration: actualDuration,
        intensity: workout.intensity || "Moderate",
        completed: true,
        exercises: completedExercises.length,
        calories: performanceData.caloriesBurned,
        avgHeartRate: performanceData.averageHeartRate,
        personalRecords: performanceData.currentPRs,
        workoutData: finalPerformance,
        userId: profile?.id || null,
      };
      savedWorkouts.unshift(workoutToSave);
      // Keep only last 100 workouts
      const trimmedWorkouts = savedWorkouts.slice(0, 100);
      localStorage.setItem('workoutHistory', JSON.stringify(trimmedWorkouts));
    } catch (error) {
      console.error('Error saving workout:', error);
    }
    
    // Save completed workout to Supabase calendar
    if (profile?.id) {
      try {
        const workoutType = workout.style || workout.workout_type || "General";
        const duration = actualDuration;
        const difficulty = workout.intensity || workout.difficulty || "moderate";
        const exercisesJson = workout.exercises || null;

        // Check if this workout was started from a saved workout (has an ID)
        const workoutId = workout.id || workout.workoutId;

        if (workoutId) {
          // Update existing saved workout with completion info
          const { error: updateError } = await supabase
            .from('workouts')
            .update({
              completed_at: workoutEndTime.toISOString(),
              calories_burned: performanceData.caloriesBurned,
              notes: JSON.stringify({
                ...(workout.notes ? (typeof workout.notes === 'string' ? JSON.parse(workout.notes) : workout.notes) : {}),
                completed: true,
                performance: {
                  formQuality: performanceData.formQuality,
                  averageHeartRate: performanceData.averageHeartRate,
                  completedExercises: completedExercises.length,
                  totalExercises,
                },
              }),
            })
            .eq('id', workoutId)
            .eq('user_id', profile.id);

          if (updateError) {
            console.error('Error updating workout completion:', updateError);
          }
        } else {
          // Create new workout entry for completed workout
          // Use workout end time as the saved_at date for calendar display
          const { error: insertError } = await supabase
            .from('workouts')
            .insert({
              user_id: profile.id,
              workout_type: workoutType,
              duration_minutes: duration,
              difficulty: difficulty,
              exercises: exercisesJson,
              completed_at: workoutEndTime.toISOString(),
              calories_burned: performanceData.caloriesBurned,
              saved_at: workoutEndTime.toISOString(), // Use completion time as saved_at for calendar
              notes: JSON.stringify({
                completed: true,
                performance: {
                  formQuality: performanceData.formQuality,
                  averageHeartRate: performanceData.averageHeartRate,
                  completedExercises: completedExercises.length,
                  totalExercises,
                },
              }),
            });

          if (insertError) {
            console.error('Error saving completed workout:', insertError);
          }
        }
      } catch (error) {
        console.error('Exception saving completed workout to Supabase:', error);
      }
    }
    
    // Dispatch custom event for calendar integration
    const workoutCompleteEvent = new CustomEvent('workout-complete', {
      detail: finalPerformance,
    });
    window.dispatchEvent(workoutCompleteEvent);

    // Set completed workout data and show modal
    setCompletedWorkoutData({
      workout,
      duration: actualDuration,
      totalElapsedTime,
      performanceData,
      completedExercises: completedExercises.length,
      totalExercises,
      rounds: workout.rounds,
      completedRounds: currentRound,
      aiInsights: finalPerformance.aiInsights,
    });
    setShowCompleteModal(true);
    setIsActive(false); // Stop the timer
  }, [workout, workoutStartTime, totalElapsedTime, performanceData, completedExercises, totalExercises, currentRound, profile]);

  // Parse reps string helper
  const parseRepsString = (reps: string | number | undefined) => {
    if (!reps) return { sets: null, reps: null };
    if (typeof reps === 'number') {
      return { sets: null, reps: reps };
    }
    if (typeof reps === 'string' && reps.includes('x')) {
      const parts = reps.split('x').map(p => parseInt(p.trim()));
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return { sets: parts[0], reps: parts[1] };
      }
    }
    return { sets: null, reps: reps };
  };

  // Get total sets for current exercise
  // If exercise has explicit sets, use those. Otherwise, sets = number of rounds
  const getCurrentExerciseSets = useCallback(() => {
    const exercise = workout.exercises[currentExercise];
    if (!exercise) return workout.rounds || 1;
    
    // If exercise has explicit sets property, use it
    if (exercise.sets && exercise.sets > 1) {
      return exercise.sets;
    }
    
    // Try to parse from reps string (e.g., "3x10")
    const parsed = parseRepsString(exercise.reps);
    if (parsed.sets && parsed.sets > 1) {
      return parsed.sets;
    }
    
    // Default: number of sets = number of rounds (exercise is done once per round)
    return workout.rounds || 1;
  }, [workout, currentExercise]);

  const currentExerciseSets = getCurrentExerciseSets();

  const handleNextExercise = useCallback(() => {
    const exercise = workout.exercises[currentExercise];
    const totalSets = getCurrentExerciseSets();

    if (isRest) {
      // Rest period ended, check if we need to do another set or move to next exercise
      setIsRest(false);
      
      // Check if we should do another set of the same exercise or move to next
      // If exercise has explicit sets > 1, do all sets before moving to next exercise
      // Otherwise, move to next exercise and sets = rounds
      const exerciseHasExplicitSets = exercise?.sets && exercise.sets > 1;
      const parsedSets = parseRepsString(exercise?.reps)?.sets;
      const hasMultipleSets = exerciseHasExplicitSets || (parsedSets && parsedSets > 1);
      
      if (hasMultipleSets && currentSet < totalSets) {
        // More sets remaining for this exercise (explicit sets)
        setCurrentSet((prev) => prev + 1);
        setTimeLeft(exercise?.duration || 60);
      } else {
        // Move to next exercise
      const nextExerciseIndex = currentExercise + 1;

      if (nextExerciseIndex >= workout.exercises.length) {
          // All exercises in round completed, move to next round
        if (currentRound >= workout.rounds) {
          handleWorkoutComplete();
          return;
        }
        setCurrentRound((prev: number) => prev + 1);
        setCurrentExercise(0);
          // Set number = current round (since each exercise is done once per round)
          setCurrentSet(currentRound + 1);
        setTimeLeft(workout.exercises[0]?.duration || 60);
      } else {
          // Move to next exercise in same round
        setCurrentExercise(nextExerciseIndex);
          // Keep same set number (we're still in the same round)
        setTimeLeft(workout.exercises[nextExerciseIndex]?.duration || 60);
        }
      }
    } else {
      // Set completed, start rest
      setIsRest(true);
      setTimeLeft(exercise?.rest || 30);
      
      // Mark exercise as completed if it was the last set
      const exerciseHasExplicitSets = exercise?.sets && exercise.sets > 1;
      const parsedSets = parseRepsString(exercise?.reps)?.sets;
      const hasMultipleSets = exerciseHasExplicitSets || (parsedSets && parsedSets > 1);
      
      if (hasMultipleSets && currentSet >= totalSets) {
        // Last set of this exercise completed
        setCompletedExercises((prev: number[]) => {
          if (!prev.includes(currentExercise)) {
            return [...prev, currentExercise];
          }
          return prev;
        });
      } else if (!hasMultipleSets && currentExercise === workout.exercises.length - 1 && currentRound >= workout.rounds) {
        // Last exercise of last round
        setCompletedExercises((prev: number[]) => {
          if (!prev.includes(currentExercise)) {
            return [...prev, currentExercise];
          }
          return prev;
        });
      }
    }
  }, [workout, currentExercise, currentRound, currentSet, isRest, handleWorkoutComplete, getCurrentExerciseSets]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev: number) => prev - 1);
        setTotalElapsedTime((prev: number) => prev + 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      handleNextExercise();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, handleNextExercise]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const currentExerciseData = workout.exercises[currentExercise];
  const parsedReps = currentExerciseData?.reps ? parseRepsString(currentExerciseData.reps) : { sets: null, reps: null };
  
  // Get total sets for current exercise
  // If exercise has explicit sets, use those. Otherwise, sets = rounds (exercise done once per round)
  const totalSetsForExercise = currentExerciseSets;
  const displayReps = parsedReps.reps || currentExerciseData?.reps;
  
  // Determine current set number
  // If exercise has explicit sets, use currentSet state
  // Otherwise, current set = current round (since exercise is done once per round)
  const exerciseHasExplicitSets = currentExerciseData?.sets && currentExerciseData.sets > 1;
  const parsedSets = parseRepsString(currentExerciseData?.reps)?.sets;
  const hasExplicitMultipleSets = exerciseHasExplicitSets || (parsedSets && parsedSets > 1);
  const displayCurrentSet = hasExplicitMultipleSets ? currentSet : currentRound;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary-blue/5 flex">
      {/* Main Workout Area */}
      <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="container px-4 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Round {currentRound}/{workout.rounds}</h2>
          <p className="text-sm text-muted-foreground">
            {workout.title || workout.name || `${workout.style || 'Workout'} Workout`}
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onExit}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Progress */}
      <div className="container px-4 mb-4">
        <Progress value={progress} className="h-2" />
        <p className="text-xs text-muted-foreground mt-1 text-center">
          {completedCount}/{totalExercises} exercises completed
        </p>
      </div>

      {/* Main Exercise Display - Reorganized for clarity */}
      <div className="flex-1 container px-4 flex flex-col items-center justify-center space-y-4 py-4">
        {isRest ? (
          /* REST PERIOD */
          <Card className="w-full max-w-2xl p-12 text-center">
            <div className="space-y-4">
              <div className="text-7xl font-bold text-green-600 mb-4">REST</div>
          <CrossFitClock
            isActive={isActive}
                timeLeft={timeLeft}
            elapsedTime={totalElapsedTime}
                mode="countdown"
                color="green"
            size="large"
          />
              <p className="text-xl text-muted-foreground mt-4">
                Great work! Catch your breath.
              </p>
            </div>
          </Card>
          ) : (
          /* ACTIVE EXERCISE - Logical flow from top to bottom */
          <div className="w-full max-w-4xl space-y-4">
            {/* 1. TIMER - Most important, at the top */}
            <div className="w-full">
              <CrossFitClock
                isActive={isActive}
                timeLeft={timeLeft}
                elapsedTime={totalElapsedTime}
                mode="countdown"
                color="red"
                size="large"
              />
              </div>

            {/* 2. EXERCISE NAME - Clear and prominent */}
            <Card className="p-6 text-center">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                {currentExerciseData?.name || currentExerciseData?.exercise || 'Exercise'}
              </h1>
                
              {/* Set and Rep Info - Clean, organized */}
              <div className="flex items-center justify-center gap-3 mt-4 flex-wrap">
                {totalSetsForExercise > 1 && (
                  <Badge variant="secondary" className="px-4 py-2 text-base">
                      Set {displayCurrentSet} of {totalSetsForExercise}
                  </Badge>
                  )}
                  {displayReps && (
                  <Badge variant="outline" className="px-4 py-2 text-base border-primary-blue/30">
                    {displayReps} {typeof displayReps === 'number' ? 'reps' : ''}
                  </Badge>
                  )}
                  {currentExerciseData?.weight && (
                  <Badge variant="outline" className="px-4 py-2 text-base border-orange-500/30">
                    {currentExerciseData.weight}
                  </Badge>
                )}
              </div>
            </Card>

            {/* 3. INSTRUCTIONS - FOCUSED, CLEAR, EASY TO READ (Priority placement) */}
            {(currentExerciseData?.instructions || currentExerciseData?.description || currentExerciseData?.form) && (() => {
              const instructionsText = currentExerciseData.instructions || currentExerciseData.description || currentExerciseData.form || '';
              
              const formatInstructions = (text: string): string[] => {
                if (!text) return [];
                
                // Preserve the original text structure - split by newlines first
                const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
                
                // Handle n8n format - Extract round-specific instructions
                // Pattern: "Round 1 (3 min work / 1 min rest): ..." or "Round 1: ..."
                const roundPattern = new RegExp(`Round\\s+${displayCurrentSet}[^:]*:\\s*(.+?)(?=Round\\s+\\d+|$)`, 'is');
                const roundMatch = text.match(roundPattern);
                
                // Also try "Set X" pattern
                const setPattern = new RegExp(`Set\\s+${displayCurrentSet}[:\\s]+(.+?)(?=Set\\s+\\d+|$)`, 'is');
                const setMatch = text.match(setPattern);
                
                // Prioritize round-specific instructions
                const specificMatch = roundMatch || setMatch;
                if (specificMatch && specificMatch[1]) {
                  // Parse the round-specific content
                  const roundContent = specificMatch[1].trim();
                  const roundLines = roundContent.split(/[.\n]/)
                    .map(line => line.trim())
                    .filter(line => line.length > 15 && !line.match(/^(Reps|Time|Duration|Round|Set):/i));
                  
                  if (roundLines.length > 0) {
                    return roundLines.slice(0, 6); // Show up to 6 instructions for round-specific
                  }
                }
                
                // Otherwise, parse all instructions - preserve bullet structure
                const instructions: string[] = [];
                
                lines.forEach(line => {
                  // Skip pure metadata headers
                  if (line.match(/^(Equipment|Goal|Equipment Needed|Instructions?|Workout Type|Difficulty|Total Time|AMOUNT OF SETS):\s*$/i)) {
                    return;
                  }
                  
                  // Remove markdown formatting but keep content
                  let cleanLine = line
                    .replace(/\*\*/g, '') // Remove bold
                    .replace(/^#{1,6}\s+/, '') // Remove headers
                    .replace(/^[•\-\*]\s+/, '') // Remove bullet markers
                    .trim();
                  
                  // Skip if it's just a header or metadata
                  if (cleanLine.match(/^(Equipment|Goal|Instructions?|Warm-up|Main|Cool-down):\s*$/i)) {
                    return;
                  }
                  
                  // Extract instruction from "Reps: ..." format
                  if (cleanLine.match(/Reps?:\s*(.+)/i)) {
                    const repMatch = cleanLine.match(/Reps?:\s*(.+)/i);
                    if (repMatch && repMatch[1]) {
                      cleanLine = repMatch[1].trim();
                    }
                  }
                  
                  // Skip pure metadata lines
                  if (cleanLine.match(/^(Sets?|Reps?|Time|Duration|Equipment):\s*$/i)) {
                    return;
                  }
                  
                  // Process the line - split long sentences if needed
                  if (cleanLine.length > 150) {
                    // Split at natural break points
                    const parts = cleanLine.split(/(?<=[.,;!?])\s+/).filter(p => p.trim().length > 20);
                    parts.forEach(part => {
                      const trimmed = part.trim();
                      if (trimmed && trimmed.length > 15) {
                        instructions.push(trimmed);
                      }
                    });
                  } else if (cleanLine.length > 15) {
                    instructions.push(cleanLine);
                  }
                });
                
                // Return instructions (up to 6 for clarity)
                return instructions.slice(0, 6);
              };
              
              // Extract section context (Warm-up, Main Run, Cool-down) from exercise name or instructions
              const getSectionContext = () => {
                const exerciseName = (currentExerciseData?.name || '').toLowerCase();
                const fullText = instructionsText.toLowerCase();
                
                if (exerciseName.includes('warm') || fullText.includes('warm-up')) {
                  return 'Warm-up';
                }
                if (exerciseName.includes('cool') || fullText.includes('cool-down')) {
                  return 'Cool-down';
                }
                if (exerciseName.includes('main') || fullText.includes('main run') || fullText.includes('main workout')) {
                  return 'Main Workout';
                }
                return null;
              };
              
              const sectionContext = getSectionContext();
              const allInstructions = formatInstructions(instructionsText);
              
              // For per-set display: prioritize key instructions
              const getDisplayInstructions = () => {
                if (allInstructions.length === 0) return [];
                
                // If there are set/round mentions, show set-specific ones
                const setMentioned = instructionsText.toLowerCase().includes('set') || 
                                    instructionsText.toLowerCase().includes('round');
                
                if (setMentioned && allInstructions.length > 4) {
                  // Show first 3-4 most important
                  return allInstructions.slice(0, 4);
                }
                
                // Show up to 5 key instructions for clarity
                return allInstructions.slice(0, 5);
              };
              
              const displayInstructions = getDisplayInstructions();
              
              if (displayInstructions.length === 0) return null;
              
              return (
                <Card className="p-6 md:p-8 bg-gradient-to-br from-primary/10 via-primary/5 to-primary-blue/10 border-2 border-primary/20 shadow-xl">
                  <div className="text-center mb-5">
                    <h3 className="text-xl md:text-2xl font-bold text-foreground mb-2">How to Do It</h3>
                    <div className="flex items-center justify-center gap-2">
                      {sectionContext && (
                        <Badge variant="secondary" className="text-xs">
                          {sectionContext}
                        </Badge>
                      )}
                      <p className="text-sm text-muted-foreground uppercase tracking-wide">
                        {sectionContext ? 'Instructions' : 'Step-by-Step Instructions'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {displayInstructions.map((instruction, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-start gap-4 p-4 md:p-5 bg-background/90 rounded-xl border-2 border-primary/15 hover:border-primary/30 hover:shadow-md transition-all"
                      >
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/25 flex items-center justify-center mt-0.5 border-2 border-primary/30">
                          <span className="text-primary font-bold text-base">{idx + 1}</span>
                        </div>
                        <p className="text-base md:text-lg text-foreground leading-relaxed flex-1 font-medium">
                          {instruction}
                  </p>
                </div>
                    ))}
                  </div>
                  
                  {displayInstructions.length < allInstructions.length && (
                    <p className="text-xs text-muted-foreground text-center mt-5 italic">
                      Showing key steps for this set
                    </p>
                  )}
                </Card>
              );
            })()}

            {/* 5. EQUIPMENT & EXTRAS - Secondary info */}
            <div className="flex items-center justify-center gap-4 flex-wrap">
              {currentExerciseData?.equipment && (
                <Badge variant="outline" className="text-sm">
                  Equipment: {currentExerciseData.equipment}
                </Badge>
              )}
              {completedExercises.includes(currentExercise) && (
                <div className="flex items-center gap-2 text-green-600">
                  <Check className="w-5 h-5" />
                  <span className="font-semibold text-sm">Completed!</span>
              </div>
              )}
            </div>
            </div>
          )}
      </div>

      {/* Controls & What's Next - Bottom section */}
      <div className="container px-4 py-6 border-t bg-background/50">
        {/* Primary Controls */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <Button
            size="lg"
            variant="outline"
            onClick={handleNextExercise}
            className="min-w-[120px]"
          >
            <SkipForward className="w-5 h-5 mr-2" />
            Skip
          </Button>
          <Button
            size="lg"
            className="min-w-[140px] bg-gradient-to-r from-primary to-primary-blue"
            onClick={() => setIsActive(!isActive)}
          >
            {isActive ? (
              <>
                <Pause className="w-5 h-5 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" />
                {timeLeft < (currentExerciseData?.duration || 60) ? "Resume" : "Start"}
              </>
            )}
          </Button>
        </div>

        {/* What's Coming Next */}
        {workout.exercises.length > currentExercise + 1 && (
          <div className="max-w-2xl mx-auto">
            <h3 className="text-sm font-semibold mb-3 text-muted-foreground text-center">Coming Up Next:</h3>
            <div className="grid grid-cols-2 gap-3">
            {workout.exercises.slice(currentExercise + 1, currentExercise + 3).map((ex: any, idx: number) => (
                <Card key={idx} className="p-4 hover:border-primary/30 transition-colors">
                  <p className="font-medium text-sm text-foreground mb-1">{ex.name || ex.exercise}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {ex.reps && <span>{ex.reps}</span>}
                    {ex.duration && <span>• {ex.duration}s</span>}
                  </div>
              </Card>
            ))}
          </div>
        </div>
        )}
      </div>
      </div>

      {/* AI Insights Sidebar */}
      <div className="w-80 border-l bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="p-6 space-y-6">
          {/* Performance Metrics */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Live Metrics
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Heart Rate</span>
                <span className="font-semibold">{performanceData.averageHeartRate} bpm</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Calories</span>
                <span className="font-semibold">{performanceData.caloriesBurned}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Form Quality</span>
                <Badge variant={performanceData.formQuality > 80 ? "default" : performanceData.formQuality > 60 ? "secondary" : "destructive"}>
                  {performanceData.formQuality}%
                </Badge>
              </div>
            </div>
          </Card>

          {/* AI Suggestions */}
          {aiSuggestions.length > 0 && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Brain className="w-4 h-4" />
                AI Coach
              </h3>
              <div className="space-y-2">
                {aiSuggestions.map((suggestion, idx) => (
                  <div key={idx} className="flex gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">{suggestion}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Workout Insights */}
          {workout.aiInsights && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Target className="w-4 h-4" />
                Workout Insights
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Difficulty:</span>
                  <Badge variant="outline">{workout.aiInsights.difficultyScore}/10</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Est. Calories:</span>
                  <span className="font-semibold">{workout.aiInsights.estimatedCalories}</span>
                </div>
                {workout.aiInsights.energyAdjustment && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {workout.aiInsights.energyAdjustment}
                  </p>
                )}
              </div>
            </Card>
          )}

          {/* Quick Actions */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Flame className="w-4 h-4 mr-2" />
                Adjust Intensity
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Target className="w-4 h-4 mr-2" />
                Modify Exercise
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Brain className="w-4 h-4 mr-2" />
                Form Check
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Workout Complete Modal */}
      {completedWorkoutData && (
        <WorkoutCompleteModal
          isOpen={showCompleteModal}
          onClose={() => {
            setShowCompleteModal(false);
            onComplete();
          }}
          workoutData={completedWorkoutData}
        />
      )}
    </div>
  );
};

export default ActiveWorkout;

