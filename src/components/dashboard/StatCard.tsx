import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    positive: boolean;
  };
  gradient?: "mint" | "lavender" | "primary";
}

const StatCard = ({ title, value, subtitle, icon: Icon, trend, gradient = "primary" }: StatCardProps) => {
  const gradients = {
    mint: "from-accent-mint/20 to-accent-mint/5",
    lavender: "from-accent-lavender/20 to-accent-lavender/5",
    primary: "from-primary/10 to-primary-blue/5"
  };

  const iconColors = {
    mint: "text-[hsl(171,53%,56%)]",
    lavender: "text-[hsl(265,68%,68%)]",
    primary: "text-primary"
  };

  return (
    <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl bg-background/80 ${iconColors[gradient]}`}>
          <Icon className="w-6 h-6" />
        </div>
        {trend && (
          <div className={`text-sm font-medium ${trend.positive ? 'text-green-600' : 'text-red-600'}`}>
            {trend.positive ? '+' : ''}{trend.value}%
          </div>
        )}
      </div>
      <div>
        <h3 className="text-sm font-medium text-muted-foreground mb-1">{title}</h3>
        <p className="text-3xl font-medium mb-1 text-foreground">{value}</p>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
    </Card>
  );
};

export default StatCard;

