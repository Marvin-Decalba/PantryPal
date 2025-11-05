import { Check, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface MealPlanCardProps {
  id: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  title: string;
  image: string;
  prepTime: number;
  calories: number;
  isCompleted?: boolean;
  onClick?: () => void;
  onMarkComplete?: () => void;
}

const mealTypeColors = {
  breakfast: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  lunch: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  dinner: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  snack: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

export function MealPlanCard({
  mealType,
  title,
  image,
  prepTime,
  calories,
  isCompleted = false,
  onClick,
  onMarkComplete,
}: MealPlanCardProps) {
  return (
    <Card
      className={`overflow-hidden hover-elevate cursor-pointer ${isCompleted ? "opacity-60" : ""}`}
      onClick={onClick}
      data-testid={`card-meal-${title.toLowerCase().replace(/\s/g, '-')}`}
    >
      <div className="flex gap-3 p-3">
        <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
          <img src={image} alt={title} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <Badge className={`text-xs ${mealTypeColors[mealType]}`}>
              {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
            </Badge>
            {isCompleted && (
              <Check className="h-4 w-4 text-green-600 dark:text-green-500" />
            )}
          </div>
          <h3 className="font-medium text-sm line-clamp-1 mb-2">{title}</h3>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{prepTime}m</span>
            </div>
            <span>•</span>
            <span>{calories} cal</span>
          </div>
        </div>
        {!isCompleted && onMarkComplete && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onMarkComplete();
            }}
            className="self-center"
            data-testid={`button-complete-${title.toLowerCase().replace(/\s/g, '-')}`}
          >
            Done
          </Button>
        )}
      </div>
    </Card>
  );
}
