import { useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MealPlanCard } from "@/components/MealPlanCard";
import breakfastImage from "@assets/generated_images/Breakfast_avocado_toast_photo_37024f80.png";
import lunchImage from "@assets/generated_images/Healthy_meal_bowl_photo_3f91f22b.png";
import dinnerImage from "@assets/generated_images/Vegetable_stir-fry_photo_adf2e4e0.png";

const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Planner() {
  const [selectedDay, setSelectedDay] = useState(2);
  const [completedMeals, setCompletedMeals] = useState<string[]>([]);

  const todaysMeals = [
    { id: "1", mealType: "breakfast" as const, title: "Avocado Toast with Eggs", image: breakfastImage, prepTime: 15, calories: 380 },
    { id: "2", mealType: "lunch" as const, title: "Mediterranean Quinoa Bowl", image: lunchImage, prepTime: 25, calories: 420 },
    { id: "3", mealType: "dinner" as const, title: "Vegetable Stir-Fry", image: dinnerImage, prepTime: 20, calories: 350 },
    { id: "4", mealType: "snack" as const, title: "Greek Yogurt with Berries", image: breakfastImage, prepTime: 5, calories: 180 },
  ];

  const handleMarkComplete = (id: string) => {
    setCompletedMeals((prev) => [...prev, id]);
  };

  const totalCalories = todaysMeals.reduce((sum, meal) => sum + meal.calories, 0);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-xl font-bold">Meal Planner</h1>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setSelectedDay(Math.max(0, selectedDay - 1))} data-testid="button-prev-day">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1 flex gap-2 overflow-x-auto">
            {daysOfWeek.map((day, index) => (
              <button
                key={day}
                onClick={() => setSelectedDay(index)}
                className={`flex-shrink-0 px-4 py-2 rounded-lg font-medium text-sm transition-colors hover-elevate ${
                  selectedDay === index
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-card-foreground"
                }`}
                data-testid={`button-day-${day.toLowerCase()}`}
              >
                {day}
                <div className="text-xs mt-1">{index + 5}</div>
              </button>
            ))}
          </div>
          <Button variant="ghost" size="icon" onClick={() => setSelectedDay(Math.min(6, selectedDay + 1))} data-testid="button-next-day">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <div className="bg-card border border-card-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">Daily Summary</h3>
            <div className="text-sm text-muted-foreground">
              {completedMeals.length} of {todaysMeals.length} meals completed
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${(completedMeals.length / todaysMeals.length) * 100}%` }}
              />
            </div>
            <span className="text-sm font-medium">{totalCalories} cal</span>
          </div>
        </div>

        <div className="space-y-3">
          {todaysMeals.map((meal) => (
            <MealPlanCard
              key={meal.id}
              {...meal}
              isCompleted={completedMeals.includes(meal.id)}
              onClick={() => console.log("Meal clicked:", meal.title)}
              onMarkComplete={() => handleMarkComplete(meal.id)}
            />
          ))}
        </div>

        <Button className="w-full" size="lg" onClick={() => console.log("Generate plan")} data-testid="button-generate-plan">
          <Sparkles className="h-5 w-5 mr-2" />
          Generate New Plan
        </Button>
      </div>
    </div>
  );
}
