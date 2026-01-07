import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Sparkles, Dumbbell, Clock, Target, Brain, Loader2, Play, Bookmark, Calendar as CalendarIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { TablesInsert } from "@/integrations/supabase/types";
import VisualSelector from "./VisualSelector";
import TimeSelector from "./TimeSelector";

interface WorkoutGeneratorProps {
  onStartWorkout: (workout: any) => void;
}

const WorkoutGenerator = ({ onStartWorkout }: WorkoutGeneratorProps) => {
  const { toast } = useToast();
  const { profile } = useAuth();
  const [workoutType, setWorkoutType] = useState<string>("");
  const [workoutTime, setWorkoutTime] = useState<string>("30");
  const [difficulty, setDifficulty] = useState<string>("moderate");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedWorkout, setGeneratedWorkout] = useState<any>(null);
  const [showWorkoutReadyModal, setShowWorkoutReadyModal] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>("09:00");

  // Helper function to safely extract error message
  const getErrorMessage = (error: any): string => {
    if (!error) return "Unknown error occurred";
    if (typeof error === 'string') return error;
    if (error instanceof Error) return error.message;
    if (error.message) return error.message;
    if (error.details) return error.details;
    if (error.hint) return error.hint;
    if (error.code) return `Error code: ${error.code}`;
    try {
      return JSON.stringify(error);
    } catch {
      return "Failed to save workout. Please check your connection and try again.";
    }
  };

  // Workout Type Options with Visual Icons
  const workoutTypeOptions = [
    { value: "squash", label: "Squash", icon: "🎾", gradient: "bg-gradient-to-br from-orange-500 to-red-500" },
    { value: "boxing", label: "Boxing", icon: "🥊", gradient: "bg-gradient-to-br from-red-500 to-pink-500" },
    { value: "tennis", label: "Tennis", icon: "🎾", gradient: "bg-gradient-to-br from-green-500 to-emerald-500" },
    { value: "basketball", label: "Basketball", icon: "🏀", gradient: "bg-gradient-to-br from-orange-500 to-amber-500" },
    { value: "soccer", label: "Soccer", icon: "⚽", gradient: "bg-gradient-to-br from-green-600 to-lime-500" },
    { value: "running", label: "Running", icon: "🏃", gradient: "bg-gradient-to-br from-blue-500 to-cyan-500" },
    { value: "cycling", label: "Cycling", icon: "🚴", gradient: "bg-gradient-to-br from-blue-600 to-indigo-500" },
    { value: "swimming", label: "Swimming", icon: "🏊", gradient: "bg-gradient-to-br from-cyan-500 to-blue-500" },
    { value: "crossfit", label: "CrossFit", icon: "💪", gradient: "bg-gradient-to-br from-red-600 to-orange-500" },
    { value: "hiit", label: "HIIT", icon: "⚡", gradient: "bg-gradient-to-br from-purple-500 to-pink-500" },
    { value: "strength", label: "Strength", icon: "🏋️", gradient: "bg-gradient-to-br from-gray-700 to-gray-900" },
    { value: "cardio", label: "Cardio", icon: "❤️", gradient: "bg-gradient-to-br from-red-500 to-rose-500" },
    { value: "yoga", label: "Yoga", icon: "🧘", gradient: "bg-gradient-to-br from-purple-400 to-indigo-500" },
    { value: "pilates", label: "Pilates", icon: "🤸", gradient: "bg-gradient-to-br from-pink-400 to-rose-500" },
    { value: "martial-arts", label: "Martial Arts", icon: "🥋", gradient: "bg-gradient-to-br from-gray-800 to-black" },
    { value: "rock-climbing", label: "Climbing", icon: "🧗", gradient: "bg-gradient-to-br from-amber-600 to-orange-600" },
    { value: "general", label: "General", icon: "🏃‍♂️", gradient: "bg-gradient-to-br from-blue-400 to-purple-500" },
  ];

  // Difficulty Options with Visual Indicators
  const difficultyOptions = [
    { value: "beginner", label: "Beginner", icon: "🌱", gradient: "bg-gradient-to-br from-green-400 to-emerald-500" },
    { value: "light", label: "Light", icon: "☁️", gradient: "bg-gradient-to-br from-blue-300 to-cyan-400" },
    { value: "moderate", label: "Moderate", icon: "⚖️", gradient: "bg-gradient-to-br from-yellow-400 to-orange-500" },
    { value: "intense", label: "Intense", icon: "🔥", gradient: "bg-gradient-to-br from-orange-500 to-red-500" },
    { value: "extreme", label: "Extreme", icon: "💀", gradient: "bg-gradient-to-br from-red-600 to-purple-600" },
  ];

  const handleGenerateWorkout = async () => {
    // Validate inputs
    if (!workoutType) {
      toast({
        title: "Workout Type Required",
        description: "Please select a workout type",
        variant: "destructive",
      });
      return;
    }

    if (!workoutTime || parseInt(workoutTime) < 10) {
      toast({
        title: "Invalid Time",
        description: "Please enter a workout time of at least 10 minutes",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      // Get label values for selected options
      const selectedWorkoutTypeOption = workoutTypeOptions.find(opt => opt.value === workoutType);
      const selectedDifficultyOption = difficultyOptions.find(opt => opt.value === difficulty);

      // Prepare payload with all user-selected fields
      const payload = {
        // Workout Type fields
        workoutType: workoutType,
        workoutTypeLabel: selectedWorkoutTypeOption?.label || workoutType,
        workoutTypeIcon: selectedWorkoutTypeOption?.icon || "",
        
        // Time/Duration fields
        workoutTime: parseInt(workoutTime),
        time: parseInt(workoutTime), // Keep for backward compatibility
        duration: parseInt(workoutTime), // Alternative field name
        timeMinutes: parseInt(workoutTime),
        
        // Difficulty fields
        difficulty: difficulty,
        difficultyLevel: difficulty, // Alternative field name
        difficultyLabel: selectedDifficultyOption?.label || difficulty,
        difficultyIcon: selectedDifficultyOption?.icon || "",
        
        // User information
        userId: profile?.id || null,
        userProfile: profile || null,
        
        // Metadata
        timestamp: new Date().toISOString(),
        selectedWorkoutType: workoutType,
        selectedDifficulty: difficulty,
        selectedTime: workoutTime,
      };

      console.log('Sending workout generation request with payload:', payload);

      // Call webhook
      const webhookUrl = import.meta.env.VITE_WORKOUT_WEBHOOK_URL || 'https://senture.app.n8n.cloud/webhook/c75df03f-fbdb-41be-851f-047c923a5061';
      
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to generate workout');
      }

      const workoutData = await response.json();

      console.log('Workout data received from webhook:', workoutData);

      // Parse n8n response - handle both structured and markdown formats
      let parsedExercises: any[] = [];
      let parsedRounds = 3;
      let parsedTitle = null;

      // Check if response is in the format [{ output: "markdown text" }]
      if (Array.isArray(workoutData) && workoutData.length > 0 && workoutData[0].output) {
        const markdownText = workoutData[0].output;
        const parsed = parseMarkdownWorkout(markdownText, workoutType, parseInt(workoutTime));
        parsedExercises = parsed.exercises;
        parsedRounds = parsed.rounds;
        parsedTitle = parsed.title;
      } 
      // Check if response has exercises array directly
      else if (Array.isArray(workoutData.exercises) && workoutData.exercises.length > 0) {
        parsedExercises = workoutData.exercises.map((ex: any) => formatExercise(ex));
      }
      // Check if response has a workout object
      else if (workoutData.workout && Array.isArray(workoutData.workout.exercises)) {
        parsedExercises = workoutData.workout.exercises.map((ex: any) => formatExercise(ex));
        parsedRounds = workoutData.workout.rounds || workoutData.rounds || 3;
        parsedTitle = workoutData.workout.title || workoutData.title;
      }
      // Fallback: try to parse as markdown if it's a string
      else if (typeof workoutData === 'string' || (workoutData.output && typeof workoutData.output === 'string')) {
        const markdownText = typeof workoutData === 'string' ? workoutData : workoutData.output;
        const parsed = parseMarkdownWorkout(markdownText, workoutType, parseInt(workoutTime));
        parsedExercises = parsed.exercises;
        parsedRounds = parsed.rounds;
        parsedTitle = parsed.title;
      }

      // Transform response to match expected workout format
      const workout = {
        id: workoutData.id || Date.now(),
        // Workout metadata
        title: parsedTitle || workoutData.title || workoutData.name || null,
        style: workoutData.style || workoutType,
        duration: workoutData.duration || parseInt(workoutTime),
        intensity: workoutData.intensity || difficulty,
        rounds: parsedRounds || workoutData.rounds || 3,
        // Use parsed exercises
        exercises: parsedExercises.length > 0 ? parsedExercises : (Array.isArray(workoutData.exercises) ? workoutData.exercises.map((ex: any) => formatExercise(ex)) : []),
        // AI Insights
        aiInsights: workoutData.aiInsights || {
          estimatedCalories: Math.round(parseInt(workoutTime) * 8),
          difficultyScore: difficulty === "extreme" ? 9 : difficulty === "intense" ? 7 : difficulty === "moderate" ? 5 : 3,
        },
        createdAt: new Date().toISOString(),
        // Preserve any other workout data from webhook
        ...workoutData,
      };

      console.log('Transformed workout:', workout);

      // Helper function to format exercise
      function formatExercise(ex: any) {
        // Parse sets and reps
        let sets = ex.sets || ex.numSets || null;
        let reps = ex.reps || ex.repetitions || ex.numReps || ex.repsString || null;
        
        // Try to parse from reps string like "3x10"
        if (reps && typeof reps === 'string' && reps.includes('x')) {
          const parts = reps.split('x').map((p: string) => parseInt(p.trim()));
          if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
            sets = parts[0];
            reps = parts[1];
          }
        }

        return {
          name: ex.name || ex.exercise || ex.exerciseName || ex.title || "Exercise",
          sets: sets || 1, // Default to 1 set if not specified
          reps: reps || "10",
          gifUrl: ex.gifUrl || ex.gif || ex.animationUrl || null,
          videoUrl: ex.videoUrl || ex.video || ex.demoUrl || null,
          imageUrl: ex.imageUrl || ex.image || ex.thumbnail || null,
          instructions: ex.instructions || ex.description || ex.form || ex.notes || ex.instruction || "",
          equipment: ex.equipment || ex.equipmentNeeded || ex.tools || null,
          weight: ex.weight || ex.load || null,
          duration: ex.duration || ex.time || ex.timeSeconds || 60,
          rest: ex.rest || ex.restTime || ex.restSeconds || 30,
          category: ex.category || ex.type || "General",
          ...ex,
        };
      }

      // Parse markdown workout response - Updated for new n8n format
      function parseMarkdownWorkout(markdown: string, workoutType: string, totalDuration: number) {
        const exercises: any[] = [];
        let rounds = 1;
        let title = null;
        const lines = markdown.split('\n');
        
        let currentExercise: any = null;
        let inInstructions = false;
        let collectingInstructions = false;

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          
          // Skip empty lines
          if (!line) {
            collectingInstructions = false;
            continue;
          }

          // Extract workout title - New format: "### THE WORKOUT TITLE: ..."
          if (!title && line.match(/THE WORKOUT TITLE:/i)) {
            const match = line.match(/THE WORKOUT TITLE:\s*(.+?)(?:\n|$)/i);
            if (match) {
              title = match[1].trim().replace(/\*\*/g, '');
            }
            continue;
          }

          // Detect exercise - New format: "### FIRST EXERCISE:", "### SECOND EXERCISE:", etc.
          const exerciseMatch = line.match(/###\s*(?:FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH|EIGHTH|NINTH|TENTH)\s+EXERCISE:\s*(.+?)(?:\n|$)/i) ||
                                line.match(/###\s*\d+\.\s*(.+?)(?::|$)/) ||
                                line.match(/^\d+\.\s*\*\*(.+?)\*\*(?::|$)/) ||
                                line.match(/^\*\*(.+?)\*\*(?::|$)/);
          
          if (exerciseMatch) {
            // Save previous exercise
            if (currentExercise && currentExercise.name) {
              exercises.push(currentExercise);
            }

            // Start new exercise
            const exerciseName = (exerciseMatch[1] || exerciseMatch[2] || exerciseMatch[3] || "").trim().replace(/\*\*/g, '');
            if (exerciseName) {
              currentExercise = {
                name: exerciseName,
                sets: 1,
                reps: null,
                duration: 60,
                rest: 30,
                instructions: "",
              };
              collectingInstructions = false;
            }
            continue;
          }

          // Extract sets and reps - New format: "AMOUNT OF SETS AND REPS: **2 Rounds** (3 minutes work, 1 minute active rest per round)"
          if (currentExercise && line.match(/AMOUNT OF SETS AND REPS:/i)) {
            // Extract rounds/sets
            const roundsMatch = line.match(/(\d+)\s+rounds?/i);
            if (roundsMatch) {
              currentExercise.sets = parseInt(roundsMatch[1]);
              rounds = Math.max(rounds, currentExercise.sets);
            }
            
            // Extract duration and rest from parentheses
            const durationMatch = line.match(/(\d+)\s+min(?:ute)?s?\s+work/i);
            if (durationMatch) {
              currentExercise.duration = parseInt(durationMatch[1]) * 60;
            }
            
            const restMatch = line.match(/(\d+)\s+min(?:ute)?s?\s+(?:active\s+)?rest/i);
            if (restMatch) {
              currentExercise.rest = parseInt(restMatch[1]) * 60;
            }
            
            continue;
          }

          // Start collecting instructions - New format: "INSTRUCTIONS:"
          if (currentExercise && line.match(/^INSTRUCTIONS:/i)) {
            collectingInstructions = true;
            inInstructions = true;
            continue;
          }

          // Collect instructions when in instructions section
          if (currentExercise && collectingInstructions) {
            // Stop collecting if we hit a new section
            if (line.match(/^###|^AMOUNT OF SETS|^---/)) {
              collectingInstructions = false;
              inInstructions = false;
              // If we hit a new exercise, the previous one is done
              if (line.match(/EXERCISE:/i)) {
                continue; // Will be handled by exerciseMatch above
              }
              continue;
            }
            
            // Preserve instruction content - clean but keep the actual instructions
            let cleanLine = line.trim();
            
            // Remove markdown bold markers but keep content
            cleanLine = cleanLine.replace(/\*\*/g, '');
            
            // Remove bullet markers but keep the content
            cleanLine = cleanLine.replace(/^[•\-\*]\s+/, '');
            
            // Skip empty lines or pure metadata headers
            if (cleanLine && 
                !cleanLine.match(/^(Time|Duration|Sets|Reps|Equipment|Instructions?):\s*$/i) &&
                cleanLine.length > 3) {
              // Add instruction line - preserve newlines for structure
              if (currentExercise.instructions) {
                currentExercise.instructions += "\n" + cleanLine;
              } else {
                currentExercise.instructions = cleanLine;
              }
            }
            continue;
          }

          // Legacy format support - Extract time/duration
          if (currentExercise && !collectingInstructions && (line.includes('**Time:**') || line.includes('Time:') || line.includes('**Duration:**'))) {
            const timeMatch = line.match(/\*\*Time:\*\*\s*(\d+)\s*(seconds?|minutes?|sec|min)/i) || 
                             line.match(/Time:\s*(\d+)\s*(seconds?|minutes?|sec|min)/i) ||
                             line.match(/\*\*Duration:\*\*\s*(\d+)\s*(seconds?|minutes?|sec|min)/i);
            if (timeMatch) {
              let timeValue = parseInt(timeMatch[1]);
              const unit = timeMatch[2].toLowerCase();
              if (unit.includes('min')) {
                timeValue = timeValue * 60;
              }
              currentExercise.duration = timeValue;
            }
          }

          // Legacy format - Extract sets and reps from text (only if not in instructions section)
          if (currentExercise && !collectingInstructions) {
            const setsRepsMatch = line.match(/(\d+)\s*x\s*(\d+)|(\d+)\s*sets?\s*(?:of\s*)?(\d+)?\s*reps?|(\d+)\s*reps?/i);
            if (setsRepsMatch) {
              if (setsRepsMatch[1] && setsRepsMatch[2]) {
                currentExercise.sets = parseInt(setsRepsMatch[1]);
                currentExercise.reps = parseInt(setsRepsMatch[2]);
              } else if (setsRepsMatch[3] && setsRepsMatch[4]) {
                currentExercise.sets = parseInt(setsRepsMatch[3]);
                currentExercise.reps = parseInt(setsRepsMatch[4]);
              } else if (setsRepsMatch[5]) {
                currentExercise.reps = parseInt(setsRepsMatch[5]);
                if (!currentExercise.sets) currentExercise.sets = 1;
              }
            }
          }
        }

        // Don't forget the last exercise
        if (currentExercise && currentExercise.name) {
          exercises.push(currentExercise);
        }

        // Expand exercises with multiple rounds into separate entries
        // This makes it easier to track progress through the workout
        const expandedExercises: any[] = [];
        exercises.forEach((ex: any) => {
          const numSets = ex.sets || 1;
          
          // If exercise has multiple rounds/sets, create separate entries for each
          if (numSets > 1) {
            for (let i = 1; i <= numSets; i++) {
              // Extract round-specific instructions if available
              let roundInstructions = ex.instructions || '';
              
              if (roundInstructions) {
                // Try to extract instructions for this specific round
                const roundPattern = new RegExp(`Round\\s+${i}[^:]*:\\s*(.+?)(?=Round\\s+\\d+|$)`, 'is');
                const roundMatch = roundInstructions.match(roundPattern);
                
                if (roundMatch && roundMatch[1]) {
                  // Found round-specific instructions
                  roundInstructions = roundMatch[1].trim();
                } else {
                  // If no round-specific match, keep all instructions (they might be general)
                  // But remove other round references to avoid confusion
                  roundInstructions = roundInstructions
                    .split('\n')
                    .filter((line: string) => {
                      // Keep lines that don't reference other rounds, or reference this round
                      const otherRoundMatch = new RegExp(`Round\\s+(?!${i})[0-9]`, 'i');
                      return !otherRoundMatch.test(line) || new RegExp(`Round\\s+${i}`, 'i').test(line);
                    })
                    .join('\n');
                }
              }
              
              expandedExercises.push({
                ...ex,
                name: `${ex.name}${numSets > 1 ? ` - Round ${i}` : ''}`,
                sets: 1, // Each entry is now 1 set
                roundNumber: i,
                totalRounds: numSets,
                instructions: roundInstructions || ex.instructions || '',
              });
            }
          } else {
            // Single set exercise, add as-is
            expandedExercises.push({
              ...ex,
              instructions: ex.instructions || '',
            });
          }
        });

        // Set default rounds if not detected
        if (rounds === 1 && expandedExercises.length > 0) {
          const maxSets = Math.max(...expandedExercises.map((ex: any) => ex.totalRounds || ex.sets || 1));
          rounds = maxSets > 1 ? maxSets : 1;
        }

        // Format exercises - ensure all fields are populated
        expandedExercises.forEach((ex: any) => {
          // If no sets specified, default to 1
          if (!ex.sets || ex.sets < 1) {
            ex.sets = 1;
          }
          
          // Set reps based on duration if not specified
          if (!ex.reps) {
            if (ex.duration) {
              // Format as time if duration-based
              const minutes = Math.floor(ex.duration / 60);
              const seconds = ex.duration % 60;
              if (minutes > 0) {
                ex.reps = seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes} min`;
              } else {
                ex.reps = `${ex.duration}s`;
              }
            } else {
              ex.reps = "As specified";
            }
          }
          
          // Ensure duration is set (default 60 seconds)
          if (!ex.duration || ex.duration < 1) {
            ex.duration = 60;
          }
          
          // Ensure rest is set (default 30 seconds)
          if (!ex.rest || ex.rest < 0) {
            ex.rest = 30;
          }
        });

        return { exercises: expandedExercises, rounds: rounds || 1, title };
      }

      // Store the generated workout and show the modal
      setGeneratedWorkout(workout);
      setShowWorkoutReadyModal(true);
    } catch (error) {
      console.error('Error generating workout:', error);
      toast({
        title: "Error",
        description: "Failed to generate workout. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartNow = () => {
    if (generatedWorkout) {
      setShowWorkoutReadyModal(false);
      onStartWorkout(generatedWorkout);
      // Reset form
      setWorkoutType("");
      setWorkoutTime("30");
      setDifficulty("moderate");
      setGeneratedWorkout(null);
    }
  };

  const handleSaveForLater = async (scheduledDateTime?: Date) => {
    console.log('Save for Later button clicked');
    console.log('Generated workout:', generatedWorkout);
    console.log('Profile:', profile);
    console.log('Scheduled date/time:', scheduledDateTime);
    
    if (!generatedWorkout) {
      console.warn('No workout to save');
      toast({
        title: "No Workout to Save",
        description: "Please generate a workout first.",
        variant: "destructive",
      });
      return;
    }

    if (!profile?.id) {
      console.warn('No profile ID');
      toast({
        title: "Authentication Required",
        description: "Please log in to save workouts.",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('Starting save process...');
      // Get workout type label - ensure it's not empty
      const workoutTypeLabel = workoutTypeOptions.find(opt => opt.value === (generatedWorkout.style || workoutType))?.label || 
                               generatedWorkout.style || 
                               workoutType ||
                               "General";
      
      // Ensure duration is valid
      const duration = generatedWorkout.duration || parseInt(workoutTime) || 30;
      
      // Ensure difficulty is valid
      const difficultyLevel = generatedWorkout.intensity || difficulty || "moderate";

      // Ensure exercises is properly formatted as JSON
      let exercisesJson = null;
      if (generatedWorkout.exercises) {
        // If it's already an object/array, it will be automatically serialized by Supabase
        // But if it's a string, we might need to parse it first
        if (typeof generatedWorkout.exercises === 'string') {
          try {
            exercisesJson = JSON.parse(generatedWorkout.exercises);
          } catch (e) {
            console.warn('Failed to parse exercises as JSON, using as-is:', e);
            exercisesJson = generatedWorkout.exercises;
          }
        } else {
          exercisesJson = generatedWorkout.exercises;
        }
      }

      // Use scheduled date/time if provided, otherwise use current time
      const savedAt = scheduledDateTime ? scheduledDateTime.toISOString() : new Date().toISOString();

        const workoutToSave = {
          user_id: profile.id,
        workout_type: workoutTypeLabel,
        duration_minutes: duration,
        difficulty: difficultyLevel,
        exercises: exercisesJson,
          saved_at: savedAt,
        };

      console.log('Saving workout:', JSON.stringify(workoutToSave, null, 2));

        const { data, error } = await supabase
          .from('workouts')
          .insert(workoutToSave)
          .select()
          .single();

        if (error) {
        // Extract error message using JSON.stringify (works better with Supabase errors)
        let errorMessage = 'Failed to save workout. Please try again.';
        let errorCode = null;
        
        // Always try JSON.stringify first - this is the most reliable way to access Supabase error properties
        try {
          const errorString = JSON.stringify(error, null, 2);
          console.error('Error saving workout - Raw JSON string:', errorString);
          
          const errorJson = JSON.parse(errorString);
          errorMessage = errorJson.message || errorJson.details || errorMessage;
          errorCode = errorJson.code;
          
          console.error('Error saving workout - Extracted:', {
            code: errorCode,
            message: errorMessage,
            details: errorJson.details,
            hint: errorJson.hint,
            fullError: errorJson
          });
        } catch (e) {
          // If JSON.stringify fails, try direct property access
          console.error('Error parsing error object:', e);
          console.error('Raw error object:', error);
          
          // Try direct access as last resort
          const directError = error as any;
          errorMessage = directError?.message || 
                        directError?.details || 
                        'Failed to save workout. Please check your permissions and try again.';
          errorCode = directError?.code;
          
          console.error('Error saving workout (direct access):', {
            code: errorCode,
            message: errorMessage
          });
        }
        
          toast({
          title: "Error Saving Workout",
          description: errorMessage,
            variant: "destructive",
          });
          return;
        }

      console.log('Workout saved successfully:', data);

        const scheduledDate = scheduledDateTime 
          ? scheduledDateTime.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            })
          : null;
        const scheduledTime = scheduledDateTime
          ? scheduledDateTime.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit'
            })
          : null;

        toast({
          title: "Workout Saved! ✅",
          description: scheduledDate && scheduledTime
            ? `Your workout has been scheduled for ${scheduledDate} at ${scheduledTime}. You can find it in your workout calendar.`
            : "Your workout has been saved. You can find it in your workout history.",
        });

        setShowWorkoutReadyModal(false);
        setShowSaveDialog(false);
        // Reset form
        setWorkoutType("");
        setWorkoutTime("30");
        setDifficulty("moderate");
        setGeneratedWorkout(null);
        setSelectedDate(new Date());
        setSelectedTime("09:00");
      } catch (error) {
        console.error('Exception saving workout:', error);
      console.error('Exception type:', typeof error);
      
      const errorMessage = getErrorMessage(error);
      
      console.error('Exception details:', {
        extractedMessage: errorMessage,
        stack: error instanceof Error ? error.stack : undefined
      });
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Workout Generator Card */}
      <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
        <CardHeader className="text-center pb-6">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-primary-blue/10">
              <Brain className="w-8 h-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-3xl font-medium gradient-text">AI Workout Generator</CardTitle>
          <CardDescription className="text-lg mt-2">
            Create personalized workouts tailored to your sport and goals
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-8">
          {/* Workout Type Visual Selector */}
          <VisualSelector
            options={workoutTypeOptions}
            value={workoutType}
            onChange={setWorkoutType}
            label="Workout Type / Sport"
            icon={<Dumbbell className="w-4 h-4 text-primary" />}
          />

          {/* Time Selector */}
          <TimeSelector
            value={workoutTime}
            onChange={setWorkoutTime}
            label="Workout Duration"
            icon={<Clock className="w-4 h-4 text-primary" />}
          />

          {/* Difficulty Visual Selector */}
          <VisualSelector
            options={difficultyOptions}
            value={difficulty}
            onChange={setDifficulty}
            label="Difficulty Level"
            icon={<Target className="w-4 h-4 text-primary" />}
          />

          {/* Generate Button */}
          <Button
            onClick={handleGenerateWorkout}
            disabled={isGenerating || !workoutType || !workoutTime}
            size="lg"
            className="w-full h-14 text-base font-medium bg-gradient-to-r from-primary to-primary-blue hover:opacity-90 shadow-lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating Your Workout...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generate Workout
              </>
            )}
          </Button>

          {/* Info Message */}
          {!workoutType && (
            <p className="text-sm text-center text-muted-foreground">
              Fill in all fields above to generate your personalized workout
            </p>
          )}
        </CardContent>
      </Card>

      {/* Workout Ready Modal */}
      <Dialog 
        open={showWorkoutReadyModal} 
        onOpenChange={(open) => {
          if (!open) {
            // If closing, reset the generated workout
            setGeneratedWorkout(null);
          }
          setShowWorkoutReadyModal(open);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center flex items-center justify-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              Your Workout is Ready!
            </DialogTitle>
            <DialogDescription asChild>
              <div className="text-center pt-2">
              {generatedWorkout ? (
                <div className="space-y-2">
                    <div className="text-lg font-semibold text-foreground">
                    {workoutTypeOptions.find(opt => opt.value === (generatedWorkout.style || workoutType))?.icon || "💪"}{" "}
                    {workoutTypeOptions.find(opt => opt.value === (generatedWorkout.style || workoutType))?.label || generatedWorkout.style || workoutType}
                    </div>
                  <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {generatedWorkout.duration || parseInt(workoutTime)} min
                    </div>
                    <div className="flex items-center gap-1">
                      <Target className="w-4 h-4" />
                      {difficultyOptions.find(opt => opt.value === (generatedWorkout.intensity || difficulty))?.label || generatedWorkout.intensity || difficulty}
                    </div>
                  </div>
                  {generatedWorkout.exercises && Array.isArray(generatedWorkout.exercises) && generatedWorkout.exercises.length > 0 ? (
                      <div className="text-sm text-muted-foreground">
                      {generatedWorkout.exercises.length} exercises • {generatedWorkout.rounds || 3} rounds
                      </div>
                  ) : (
                      <div className="text-sm text-muted-foreground">
                      Workout ready to start
                      </div>
                  )}
                </div>
              ) : (
                  <div className="text-sm text-muted-foreground">Loading workout details...</div>
              )}
              </div>
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3 pt-4">
            <Button
              onClick={handleStartNow}
              size="lg"
              disabled={!generatedWorkout}
              className="w-full gradient-primary text-primary-foreground h-12 text-base font-semibold"
            >
              <Play className="w-5 h-5 mr-2" />
              Start Now
            </Button>
            <Button
              type="button"
              onClick={() => setShowSaveDialog(true)}
              size="lg"
              variant="outline"
              disabled={!generatedWorkout}
              className="w-full h-12 text-base font-semibold"
            >
              <Bookmark className="w-5 h-5 mr-2" />
              Save for Later
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Save Workout Dialog with Date/Time Picker */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              Schedule Workout
            </DialogTitle>
            <DialogDescription>
              Choose a date and time to save this workout to your calendar
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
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

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowSaveDialog(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (selectedDate && selectedTime) {
                  // Combine date and time
                  const [hours, minutes] = selectedTime.split(':').map(Number);
                  const scheduledDateTime = new Date(selectedDate);
                  scheduledDateTime.setHours(hours, minutes, 0, 0);
                  
                  await handleSaveForLater(scheduledDateTime);
                  setShowSaveDialog(false);
                }
              }}
              disabled={!selectedDate || !selectedTime}
              className="flex-1"
            >
              <Bookmark className="w-4 h-4 mr-2" />
              Save to Calendar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WorkoutGenerator;

