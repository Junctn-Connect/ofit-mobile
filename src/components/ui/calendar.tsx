import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export interface CalendarProps {
  className?: string;
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
  mode?: "single" | "range";
  disabled?: (date: Date) => boolean;
  showOutsideDays?: boolean;
  month?: Date;
  onMonthChange?: (date: Date) => void;
}

function Calendar({
  className,
  selected,
  onSelect,
  mode = "single",
  disabled,
  showOutsideDays = true,
  month: controlledMonth,
  onMonthChange,
  ...props
}: CalendarProps) {
  const [internalMonth, setInternalMonth] = React.useState(controlledMonth || new Date());
  const month = controlledMonth || internalMonth;

  const handleMonthChange = (newMonth: Date) => {
    if (!controlledMonth) {
      setInternalMonth(newMonth);
    }
    onMonthChange?.(newMonth);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(month);
    newMonth.setMonth(newMonth.getMonth() + (direction === 'next' ? 1 : -1));
    handleMonthChange(newMonth);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    // Add days from next month to fill the grid
    const remainingCells = 42 - days.length; // 6 rows * 7 days
    for (let day = 1; day <= remainingCells; day++) {
      days.push(new Date(year, month + 1, day));
    }

    return days;
  };

  const isSameDay = (date1: Date | undefined, date2: Date | undefined) => {
    if (!date1 || !date2) return false;
    return date1.toDateString() === date2.toDateString();
  };

  const isToday = (date: Date) => {
    return isSameDay(date, new Date());
  };

  const isSelected = (date: Date) => {
    if (!selected) return false;
    return isSameDay(date, selected);
  };

  const isDisabled = (date: Date) => {
    if (disabled) return disabled(date);
    return false;
  };

  const handleDateClick = (date: Date) => {
    if (isDisabled(date)) return;
    onSelect?.(date);
  };

  const days = getDaysInMonth(month);
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className={cn("p-3", className)} {...props}>
      <div className="flex flex-col space-y-4">
        {/* Header */}
        <div className="flex justify-center pt-1 relative items-center">
          <button
            type="button"
            onClick={() => navigateMonth('prev')}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 absolute left-1"
            )}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="text-sm font-medium">
            {monthNames[month.getMonth()]} {month.getFullYear()}
          </div>
          <button
            type="button"
            onClick={() => navigateMonth('next')}
            className={cn(
          buttonVariants({ variant: "outline" }),
              "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 absolute right-1"
            )}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="space-y-4">
          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1">
            {dayNames.map((day) => (
              <div
                key={day}
                className="text-muted-foreground rounded-md w-9 font-normal text-[0.8rem] text-center"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((date, index) => {
              if (!date) {
                return <div key={index} className="h-9 w-9" />;
              }

              const isCurrentMonth = date.getMonth() === month.getMonth();
              const isSelectedDate = isSelected(date);
              const isTodayDate = isToday(date);
              const isDisabledDate = isDisabled(date);

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleDateClick(date)}
                  disabled={isDisabledDate}
                  className={cn(
          buttonVariants({ variant: "ghost" }),
                    "h-9 w-9 p-0 font-normal",
                    !isCurrentMonth && showOutsideDays && "text-muted-foreground opacity-50",
                    !showOutsideDays && !isCurrentMonth && "invisible",
                    isSelectedDate && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                    isTodayDate && !isSelectedDate && "bg-accent text-accent-foreground",
                    isDisabledDate && "text-muted-foreground opacity-50 cursor-not-allowed"
                  )}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

Calendar.displayName = "Calendar";

export { Calendar };
