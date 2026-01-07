import { Card } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

interface MotivationCardProps {
  message: string;
  type: "reminder" | "tip" | "achievement";
}

const MotivationCard = ({ message, type }: MotivationCardProps) => {
  const styles = {
    reminder: {
      bg: "bg-gradient-to-r from-accent-mint/10 to-accent-mint/5",
      border: "border-l-4 border-[hsl(171,53%,56%)]",
      icon: "text-[hsl(171,53%,56%)]"
    },
    tip: {
      bg: "bg-gradient-to-r from-primary/10 to-primary-blue/5",
      border: "border-l-4 border-primary",
      icon: "text-primary"
    },
    achievement: {
      bg: "bg-gradient-to-r from-accent-lavender/10 to-accent-lavender/5",
      border: "border-l-4 border-[hsl(265,68%,68%)]",
      icon: "text-[hsl(265,68%,68%)]"
    }
  };

  return (
    <Card className="p-4 bg-background border border-border/40 rounded-xl shadow-sm">
      <div className="flex gap-3">
        <Sparkles className={`w-5 h-5 flex-shrink-0 ${styles[type].icon}`} />
        <p className="text-sm leading-relaxed text-foreground">{message}</p>
      </div>
    </Card>
  );
};

export default MotivationCard;

