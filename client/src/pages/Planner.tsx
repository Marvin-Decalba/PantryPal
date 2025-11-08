import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MealPlanCard } from "@/components/MealPlanCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import type { MealPlan } from "@shared/schema";
import { addDays, startOfWeek, format, isSameDay } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import placeholderImage from "@assets/generated_images/Healthy_meal_bowl_photo_3f91f22b.png";

const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Planner() {
  const [selectedDayOffset, setSelectedDayOffset] = useState(0);
  const { toast } = useToast();

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const selectedDate = addDays(weekStart, selectedDayOffset);

  const { data: allMealPlans = [], isLoading } = useQuery<MealPlan[]>({
    queryKey: ["/api/meal-plans"],
  });

  const generateMutation = useMutation({
    mutationFn: () => apiRequest("/api/meal-plans/generate", "POST", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans"] });
      toast({ title: "Success", description: "New meal plan generated!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate meal plan", variant: "destructive" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/meal-plans/${id}/complete`, "PATCH", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans/calories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements/streak"] });
    },
  });

  const uncompleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/meal-plans/${id}/uncomplete`, "PATCH", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans/calories"] });
    },
  });

  const selectedDayMeals = allMealPlans.filter(plan => 
    isSameDay(new Date(plan.date), selectedDate)
  );

  const completedMealsCount = selectedDayMeals.filter(m => m.isCompleted).length;
  const totalCalories = selectedDayMeals.reduce((sum, meal) => sum + (meal.calories || 0), 0);

  const handleToggleComplete = (meal: MealPlan) => {
    if (meal.isCompleted) {
      uncompleteMutation.mutate(meal.id);
    } else {
      completeMutation.mutate(meal.id);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-xl font-bold" data-testid="text-planner-title">Meal Planner</h1>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setSelectedDayOffset(Math.max(0, selectedDayOffset - 1))} 
            data-testid="button-prev-day"
            disabled={selectedDayOffset === 0}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1 flex gap-2 overflow-x-auto">
            {daysOfWeek.map((day, index) => {
              const dayDate = addDays(weekStart, index);
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDayOffset(index)}
                  className={`flex-shrink-0 px-4 py-2 rounded-lg font-medium text-sm transition-colors hover-elevate ${
                    selectedDayOffset === index
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-card-foreground"
                  }`}
                  data-testid={`button-day-${day.toLowerCase()}`}
                >
                  {day}
                  <div className="text-xs mt-1">{format(dayDate, "d")}</div>
                </button>
              );
            })}
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setSelectedDayOffset(Math.min(6, selectedDayOffset + 1))} 
            data-testid="button-next-day"
            disabled={selectedDayOffset === 6}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">Daily Summary</h3>
            <div className="text-sm text-muted-foreground">
              {completedMealsCount} of {selectedDayMeals.length} meals completed
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: selectedDayMeals.length > 0 ? `${(completedMealsCount / selectedDayMeals.length) * 100}%` : "0%" }}
              />
            </div>
            <span className="text-sm font-medium">{totalCalories} cal</span>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : selectedDayMeals.length > 0 ? (
          <div className="space-y-3">
            {selectedDayMeals.map((meal) => (
              <MealPlanCard
                key={meal.id}
                id={meal.id}
                mealType={meal.mealType as "breakfast" | "lunch" | "dinner" | "snack"}
                title={meal.title}
                image={placeholderImage}
                prepTime={meal.prepTime || 0}
                calories={meal.calories || 0}
                isCompleted={meal.isCompleted ?? false}
                onClick={() => {}}
                onMarkComplete={() => handleToggleComplete(meal)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p>No meals planned for this day</p>
            <p className="text-sm mt-2">Generate a meal plan to get started</p>
          </div>
        )}

        <Button 
          className="w-full" 
          size="lg" 
          onClick={() => generateMutation.mutate()} 
          disabled={generateMutation.isPending}
          data-testid="button-generate-plan"
        >
          <Sparkles className="h-5 w-5 mr-2" />
          {generateMutation.isPending ? "Generating..." : "Generate New Plan"}
        </Button>
      </div>
    </div>
  );
}
