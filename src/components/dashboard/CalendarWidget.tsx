'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from '../../hooks/useRouter';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Dumbbell, Clock, X } from 'lucide-react';

// Helper functions to replace date-fns
const formatDate = (date: Date, formatStr: string): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  if (formatStr === 'yyyy-MM-dd') return `${year}-${month}-${day}`;
  if (formatStr === 'HH:mm') return `${hours}:${minutes}`;
  if (formatStr === 'MMMM yyyy') {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return `${monthNames[date.getMonth()]} ${year}`;
  }
  if (formatStr === 'd') return day;
  return `${year}-${month}-${day}`;
};

const startOfMonth = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

const endOfMonth = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
};

const eachDayOfInterval = (interval: { start: Date; end: Date }): Date[] => {
  const days: Date[] = [];
  const current = new Date(interval.start);
  const end = new Date(interval.end);
  
  while (current <= end) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  
  return days;
};

const isSameMonth = (date1: Date, date2: Date): boolean => {
  return date1.getFullYear() === date2.getFullYear() && date1.getMonth() === date2.getMonth();
};

const isSameDay = (date1: Date, date2: Date): boolean => {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
};

const addMonths = (date: Date, months: number): Date => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
};

const subMonths = (date: Date, months: number): Date => {
  return addMonths(date, -months);
};

const getDay = (date: Date): number => {
  return date.getDay();
};

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD format
  time?: string; // HH:MM format
  type: 'workout' | 'nutrition' | 'appointment' | 'reminder' | 'custom';
  color?: string;
  createdAt: string;
}

const CalendarWidget = () => {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    type: 'custom' as CalendarEvent['type'],
  });

  // Load events from localStorage on mount
  useEffect(() => {
    const storedEvents = localStorage.getItem('calendar-events');
    if (storedEvents) {
      try {
        setEvents(JSON.parse(storedEvents));
      } catch (error) {
        console.error('Error loading events:', error);
      }
    }
  }, []);

  // Save events to localStorage whenever events change
  useEffect(() => {
    if (events.length > 0 || localStorage.getItem('calendar-events')) {
      localStorage.setItem('calendar-events', JSON.stringify(events));
    }
  }, [events]);

  const addWorkoutToCalendar = useCallback((workoutData: any) => {
    const now = new Date();
    const newEvent: CalendarEvent = {
      id: `workout-${Date.now()}`,
      title: `${workoutData.style || 'Workout'} - ${workoutData.duration || 30} min`,
      description: `Completed ${workoutData.exercises?.length || 0} exercises`,
      date: formatDate(now, 'yyyy-MM-dd'),
      time: formatDate(now, 'HH:mm'),
      type: 'workout',
      color: '#EE730D',
      createdAt: new Date().toISOString(),
    };
    setEvents((prev) => [...prev, newEvent]);
  }, []);

  // Listen for workout completion events
  useEffect(() => {
    const handleWorkoutComplete = (event: Event) => {
      const customEvent = event as CustomEvent;
      const workoutData = customEvent.detail;
      addWorkoutToCalendar(workoutData);
    };

    window.addEventListener('workout-complete', handleWorkoutComplete);
    return () => {
      window.removeEventListener('workout-complete', handleWorkoutComplete);
    };
  }, [addWorkoutToCalendar]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // Get first day of month to calculate offset
  const firstDayOfWeek = getDay(monthStart);
  const daysBeforeMonth = Array.from({ length: firstDayOfWeek }, (_, i) => {
    const date = new Date(monthStart);
    date.setDate(date.getDate() - (firstDayOfWeek - i));
    return date;
  });

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => isSameDay(new Date(event.date), date));
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setFormData({
      title: '',
      description: '',
      date: formatDate(date, 'yyyy-MM-dd'),
      time: '',
      type: 'custom',
    });
    setEditingEvent(null);
    setIsDialogOpen(true);
  };

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description || '',
      date: event.date,
      time: event.time || '',
      type: event.type,
    });
    setIsDialogOpen(true);
  };

  const handleSaveEvent = () => {
    if (!formData.title || !formData.date) return;

    if (editingEvent) {
      // Update existing event
      setEvents((prev) =>
        prev.map((event) =>
          event.id === editingEvent.id
            ? {
                ...event,
                ...formData,
                updatedAt: new Date().toISOString(),
              }
            : event
        )
      );
    } else {
      // Create new event
      const newEvent: CalendarEvent = {
        id: `event-${Date.now()}`,
        ...formData,
        createdAt: new Date().toISOString(),
      };
      setEvents((prev) => [...prev, newEvent]);
    }

    setIsDialogOpen(false);
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      date: '',
      time: '',
      type: 'custom',
    });
  };

  const handleDeleteEvent = () => {
    if (editingEvent) {
      setEvents((prev) => prev.filter((event) => event.id !== editingEvent.id));
      setIsDialogOpen(false);
      setEditingEvent(null);
    }
  };

  const handlePreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const getEventColor = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'workout':
        return 'bg-primary text-primary-foreground';
      case 'nutrition':
        return 'bg-green-500 text-white';
      case 'appointment':
        return 'bg-blue-500 text-white';
      case 'reminder':
        return 'bg-yellow-500 text-white';
      default:
        return 'bg-muted text-foreground';
    }
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const handleCalendarClick = () => {
    router.push('/workout?tab=calendar');
  };

  return (
    <>
      <Card 
        className="p-6 bg-background border border-border/40 rounded-xl shadow-sm cursor-pointer hover:shadow-md transition-shadow"
        onClick={handleCalendarClick}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-foreground">
            {formatDate(currentDate, 'MMMM yyyy')}
          </h3>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handlePreviousMonth}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentDate(new Date())}
            >
              <CalendarIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleNextMonth}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((day) => (
            <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Days before month start */}
          {daysBeforeMonth.map((date, idx) => (
            <div
              key={`before-${idx}`}
              className="min-h-[60px] p-1 text-muted-foreground/30 text-sm"
            >
              <span>{formatDate(date, 'd')}</span>
            </div>
          ))}

          {/* Days in month */}
          {daysInMonth.map((date) => {
            const isToday = isSameDay(date, new Date());
            const dayEvents = getEventsForDate(date);
            const isCurrentMonth = isSameMonth(date, currentDate);

            return (
              <div
                key={date.toISOString()}
                onClick={() => handleDateClick(date)}
                className={`min-h-[60px] p-1 border rounded-md cursor-pointer hover:bg-accent transition-colors ${
                  isToday
                    ? 'bg-primary/10 border-primary'
                    : 'border-border hover:border-primary/50'
                } ${!isCurrentMonth ? 'opacity-50' : ''}`}
              >
                <div
                  className={`text-sm font-medium mb-1 ${
                    isToday ? 'text-primary font-bold' : 'text-foreground'
                  }`}
                >
                  {formatDate(date, 'd')}
                </div>
                <div className="space-y-0.5">
                  {dayEvents.slice(0, 2).map((event) => (
                    <div
                      key={event.id}
                      onClick={(e) => handleEventClick(event, e)}
                      className={`text-[10px] px-1 py-0.5 rounded truncate ${getEventColor(event.type)}`}
                      title={event.title}
                    >
                      {event.time && (
                        <Clock className="inline h-2 w-2 mr-0.5" />
                      )}
                      {event.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="text-[10px] text-muted-foreground px-1">
                      +{dayEvents.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Event Button */}
        <Button
          className="w-full mt-4"
          onClick={() => {
            setSelectedDate(new Date());
            setFormData({
              title: '',
              description: '',
              date: formatDate(new Date(), 'yyyy-MM-dd'),
              time: '',
              type: 'custom',
            });
            setEditingEvent(null);
            setIsDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Event
        </Button>
      </Card>

      {/* Event Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingEvent ? 'Edit Event' : 'Add New Event'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="e.g., Morning Run, Gym Session"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) =>
                    setFormData({ ...formData, time: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Event Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value: CalendarEvent['type']) =>
                  setFormData({ ...formData, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="workout">
                    <div className="flex items-center gap-2">
                      <Dumbbell className="h-4 w-4" />
                      Workout
                    </div>
                  </SelectItem>
                  <SelectItem value="nutrition">Nutrition</SelectItem>
                  <SelectItem value="appointment">Appointment</SelectItem>
                  <SelectItem value="reminder">Reminder</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Add notes or details..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="flex justify-between">
            {editingEvent && (
              <Button
                variant="destructive"
                onClick={handleDeleteEvent}
              >
                <X className="h-4 w-4 mr-2" />
                Delete
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveEvent} disabled={!formData.title || !formData.date}>
                {editingEvent ? 'Update' : 'Create'} Event
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CalendarWidget;
