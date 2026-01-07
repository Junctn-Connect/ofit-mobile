'use client';

import { useState } from "react";
import Logo from "@/components/Logo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import WorkoutGenerator from "@/components/workout/WorkoutGenerator";
import ActiveWorkout from "@/components/workout/ActiveWorkout";
import WorkoutHistory from "@/components/workout/WorkoutHistory";
import ExerciseLibrary from "@/components/workout/ExerciseLibrary";
import TrainingAnalytics from "@/components/workout/TrainingAnalytics";
import WorkoutCalendar from "@/components/workout/WorkoutCalendar";

const Workout = () => {
  const [activeWorkout, setActiveWorkout] = useState<any>(null);

  if (activeWorkout) {
    return (
      <ActiveWorkout
        workout={activeWorkout}
        onComplete={() => setActiveWorkout(null)}
        onExit={() => setActiveWorkout(null)}
      />
    );
  }

  return (
    <>
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="h-full w-full bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:35px_35px] opacity-30 [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
      </div>

      {/* Main Content - Centered Layout */}
      <div className="relative flex flex-col items-center w-full">
        {/* Page Header */}
        <div className="space-y-7 text-center mb-10 w-full max-w-6xl">
          <div className="space-y-4">
            <h1 className="text-4xl font-medium md:text-5xl gradient-text">Workout Engine</h1>
            <p className="text-muted-foreground text-lg">Build strength, track progress, and achieve your fitness goals</p>
          </div>
        </div>

      {/* Main Content */}
      <main className="w-full max-w-6xl">
        <Tabs defaultValue="generator" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8">
            <TabsTrigger value="generator">New Workout</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="exercises">Exercises</TabsTrigger>
          </TabsList>

          <TabsContent value="generator" className="space-y-6">
            <WorkoutGenerator onStartWorkout={setActiveWorkout} />
          </TabsContent>

          <TabsContent value="calendar" className="space-y-6">
            <WorkoutCalendar />
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <WorkoutHistory onRestartWorkout={setActiveWorkout} />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <TrainingAnalytics />
          </TabsContent>

          <TabsContent value="exercises" className="space-y-6">
            <ExerciseLibrary onStartWorkout={setActiveWorkout} />
          </TabsContent>
        </Tabs>
      </main>
        </div>
    </>
  );
};

export default Workout;

