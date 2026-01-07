import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface FeatureCardProps {
  title: string;
  description?: string;
  features?: string[];
  cta?: string;
  onCtaClick?: () => void;
  highlighted?: boolean;
  popular?: boolean;
  children?: ReactNode;
  className?: string;
}

export function FeatureCard({
  title,
  description,
  features,
  cta,
  onCtaClick,
  highlighted = false,
  popular = false,
  children,
  className,
}: FeatureCardProps) {
  return (
    <Card
      className={cn(
        "relative flex flex-col gap-8 overflow-hidden p-6",
        highlighted
          ? "bg-gradient-to-br from-primary to-primary-blue text-white border-primary"
          : "bg-background text-foreground",
        popular && "ring-2",
        popular && "[--tw-ring-color:hsl(171,53%,56%)]",
        className
      )}
    >
      {highlighted && (
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:45px_45px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
      )}
      {popular && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.1),rgba(255,255,255,0))]" />
      )}

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-2">
          <h2 className="text-xl font-medium capitalize">{title}</h2>
          {popular && (
            <Badge variant="secondary" className="mt-1 z-10" style={{ backgroundColor: 'hsl(171, 53%, 56%)', color: 'hsl(171, 53%, 20%)' }}>
              🔥 Most Popular
            </Badge>
          )}
        </div>

        {description && (
          <h3 className="text-sm font-medium mb-4">{description}</h3>
        )}

        {children || (
          <>
            {features && features.length > 0 && (
              <div className="flex-1 space-y-2">
                <ul className="space-y-2">
                  {features.map((feature, index) => (
                    <li
                      key={index}
                      className={cn(
                        "flex items-center gap-2 text-sm font-medium",
                        highlighted ? "text-white" : "text-muted-foreground"
                      )}
                    >
                      <span className="text-primary">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {cta && (
          <Button
            variant={highlighted ? "secondary" : "default"}
            className="w-full mt-4"
            onClick={onCtaClick}
          >
            {cta}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </Card>
  );
}

