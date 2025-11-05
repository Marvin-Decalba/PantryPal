import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface AchievementBadgeProps {
  icon: LucideIcon;
  title: string;
  description: string;
  isUnlocked?: boolean;
}

export function AchievementBadge({
  icon: Icon,
  title,
  description,
  isUnlocked = false,
}: AchievementBadgeProps) {
  return (
    <Card
      className={`p-4 text-center ${!isUnlocked && "opacity-50"}`}
      data-testid={`badge-${title.toLowerCase().replace(/\s/g, '-')}`}
    >
      <div className="flex flex-col items-center gap-2">
        <div
          className={`h-16 w-16 rounded-full flex items-center justify-center ${
            isUnlocked
              ? "bg-gradient-to-br from-primary to-green-600"
              : "bg-muted"
          }`}
        >
          <Icon className={`h-8 w-8 ${isUnlocked ? "text-white" : "text-muted-foreground"}`} />
        </div>
        <h3 className="font-semibold text-sm">{title}</h3>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </Card>
  );
}
