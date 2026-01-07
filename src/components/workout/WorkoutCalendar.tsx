"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, Dumbbell, Clock, Flame, Calendar } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/integrations/supabase/client"

interface WorkoutEvent {
  id: string
  title: string
  date: Date
  startTime: string
  duration: number
  type: string
  intensity: string
  completed: boolean
}

const WorkoutCalendar = () => {
  const { profile } = useAuth()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [workouts, setWorkouts] = useState<WorkoutEvent[]>([])
  const [loading, setLoading] = useState(false)
  const [draggedEvent, setDraggedEvent] = useState<WorkoutEvent | null>(null)
  const [dragOverSlot, setDragOverSlot] = useState<{ date: Date; time: string } | null>(null)

  // Fetch workouts from Supabase
  useEffect(() => {
    if (profile?.id) {
      fetchWorkouts()
    }
  }, [profile?.id])

  const fetchWorkouts = async () => {
    if (!profile?.id) return

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', profile.id)
        .order('saved_at', { ascending: false })

      if (error) {
        console.error('Error fetching workouts:', error)
        return
      }

      // Transform Supabase data to WorkoutEvent format
      const transformedWorkouts: WorkoutEvent[] = (data || []).map((workout) => {
        const savedDate = new Date(workout.saved_at)
        const hours = savedDate.getHours()
        const minutes = savedDate.getMinutes()
        const startTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`

        return {
          id: workout.id,
          title: workout.workout_type || "Workout",
          date: savedDate,
          startTime: startTime,
          duration: workout.duration_minutes || 30,
          type: workout.workout_type || "General",
          intensity: workout.difficulty || "Moderate",
          completed: workout.completed_at !== null,
        }
      })

      setWorkouts(transformedWorkouts)
    } catch (error) {
      console.error('Exception fetching workouts:', error)
    } finally {
      setLoading(false)
    }
  }

  // Listen for workout completion events to refresh
  useEffect(() => {
    const handleWorkoutComplete = () => {
      // Refresh workouts when a workout is completed
      if (profile?.id) {
        fetchWorkouts()
      }
    }

    window.addEventListener('workout-complete', handleWorkoutComplete as EventListener)

    return () => {
      window.removeEventListener('workout-complete', handleWorkoutComplete as EventListener)
    }
  }, [profile?.id])

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1))
      return newDate
    })
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }

    return days
  }

  const getWorkoutsForDate = (date: Date) => {
    return workouts.filter(workout =>
      workout.date.toDateString() === date.toDateString()
    )
  }

  const handleDragStart = (e: React.DragEvent, workout: WorkoutEvent) => {
    setDraggedEvent(workout)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, date: Date, time: string) => {
    e.preventDefault()
    setDragOverSlot({ date, time })
  }

  const handleDragLeave = () => {
    setDragOverSlot(null)
  }

  const handleDrop = async (e: React.DragEvent, date: Date, time: string) => {
    e.preventDefault()
    if (!draggedEvent || !profile?.id) return

    // Combine date and time
    const [hours, minutes] = time.split(':').map(Number)
    const newDateTime = new Date(date)
    newDateTime.setHours(hours, minutes, 0, 0)

    // Update in Supabase
    try {
      const { error } = await supabase
        .from('workouts')
        .update({
          saved_at: newDateTime.toISOString(),
        })
        .eq('id', draggedEvent.id)
        .eq('user_id', profile.id)

      if (error) {
        console.error('Error updating workout date:', error)
        return
      }

      // Update local state
    setWorkouts(prev => prev.map(workout =>
      workout.id === draggedEvent.id
          ? { ...workout, date: newDateTime, startTime: time }
        : workout
    ))
    } catch (error) {
      console.error('Exception updating workout date:', error)
    }

    setDraggedEvent(null)
    setDragOverSlot(null)
  }

  const timeSlots = [
    "06:00", "07:00", "08:00", "09:00", "10:00",
    "11:00", "12:00", "13:00", "14:00", "15:00",
    "16:00", "17:00", "18:00", "19:00", "20:00"
  ]

  const daysInMonth = getDaysInMonth(currentDate)
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"]

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-background/80">
                <Dumbbell className="w-6 h-6 text-[hsl(171,53%,56%)]" />
              </div>
              <div>
                <CardTitle className="text-2xl">Workout Calendar</CardTitle>
                <p className="text-muted-foreground">
                  Schedule and manage your workouts with drag-and-drop
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-lg font-semibold min-w-[140px] text-center">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-3">
          <Card>
            <CardContent className="p-6">
              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Days */}
              <div className="grid grid-cols-7 gap-1">
                {daysInMonth.map((date, index) => {
                  if (!date) {
                    return <div key={index} className="aspect-square" />
                  }

                  const dayWorkouts = getWorkoutsForDate(date)
                  const isToday = date.toDateString() === new Date().toDateString()
                  const isSelected = selectedDate?.toDateString() === date.toDateString()

                  return (
                    <div
                      key={index}
                      className={cn(
                        "aspect-square border rounded-lg p-1 cursor-pointer transition-all hover:bg-muted/50",
                        isToday && "bg-primary/10 border-primary",
                        isSelected && "bg-accent border-accent-foreground"
                      )}
                      onClick={() => setSelectedDate(date)}
                    >
                      <div className="text-xs font-medium mb-1">{date.getDate()}</div>
                      <div className="space-y-1">
                        {dayWorkouts.slice(0, 2).map(workout => (
                          <div
                            key={workout.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, workout)}
                            className={cn(
                              "text-xs p-1 rounded cursor-move transition-all",
                              workout.type === 'Strength' && "bg-blue-100 text-blue-800",
                              workout.type === 'HIIT' && "bg-red-100 text-red-800",
                              workout.type === 'Cardio' && "bg-green-100 text-green-800",
                              workout.completed && "opacity-60"
                            )}
                          >
                            {workout.title.substring(0, 8)}...
                          </div>
                        ))}
                        {dayWorkouts.length > 2 && (
                          <div className="text-xs text-muted-foreground">
                            +{dayWorkouts.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Time Slots / Selected Day Details */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {selectedDate ? selectedDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric'
                }) : "Select a day"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedDate ? (
                <div className="space-y-2">
                  {timeSlots.map(time => {
                    const slotWorkouts = workouts.filter(w =>
                      w.date.toDateString() === selectedDate.toDateString() &&
                      w.startTime === time
                    )

                    const isDragOver = dragOverSlot?.date.toDateString() === selectedDate.toDateString() &&
                                     dragOverSlot?.time === time

                    return (
                      <div
                        key={time}
                        className={cn(
                          "flex items-center gap-2 p-2 rounded border-2 border-dashed border-transparent min-h-[40px]",
                          "transition-all",
                          isDragOver && "border-primary bg-primary/5"
                        )}
                        onDragOver={(e) => handleDragOver(e, selectedDate, time)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, selectedDate, time)}
                      >
                        <span className="text-xs font-medium w-12">{time}</span>
                        <div className="flex-1 space-y-1">
                          {slotWorkouts.map(workout => (
                            <div
                              key={workout.id}
                              className="flex items-center gap-2 p-2 rounded bg-muted/50"
                            >
                              <Dumbbell className="w-3 h-3" />
                              <div className="flex-1">
                                <div className="text-xs font-medium">{workout.title}</div>
                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {workout.duration}min
                                  <Flame className="w-3 h-3 ml-1" />
                                  {workout.intensity}
                                </div>
                              </div>
                              <Badge
                                variant={workout.completed ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {workout.completed ? "Done" : workout.type}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Click on a date to view scheduled workouts</p>
                  <p className="text-xs mt-1">Drag workouts to reschedule them</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Instructions */}
      <Card className="bg-background border border-border/40 rounded-xl shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Dumbbell className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-800 mb-2">How to Use the Calendar</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• <strong>Completed workouts</strong> are automatically added to tomorrow's schedule</li>
                <li>• <strong>Drag and drop</strong> workout events to reschedule them</li>
                <li>• <strong>Click on dates</strong> to view detailed time slots</li>
                <li>• <strong>Drop workouts</strong> onto time slots to schedule them</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default WorkoutCalendar
