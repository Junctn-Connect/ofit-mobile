import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
  children?: ReactNode;
}

export function SectionHeader({ title, subtitle, className, children }: SectionHeaderProps) {
  return (
    <div className={cn("space-y-7 text-center", className)}>
      <div className="space-y-4">
        <h1 className="text-4xl font-medium md:text-5xl gradient-text">{title}</h1>
        {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

