import { useQuery } from "@tanstack/react-query";
import { Camera, Plus, CalendarPlus, ShoppingCart, AlertCircle, Flame, Package } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { RecipeCard } from "@/components/RecipeCard";
import { QuickActionButton } from "@/components/QuickActionButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InventoryItem } from "@/components/InventoryItem";
import { Skeleton } from "@/components/ui/skeleton";
import type { InventoryItem as InventoryItemType, MealPlan, User } from "@shared/schema";
import { format, isSameDay, isBefore, addDays } from "date-fns";
import placeholderMealImage from "@assets/generated_images/Healthy_meal_bowl_photo_3f91f22b.png";

function getExpiryStatus(expiryDate: Date): "good" | "warning" | "expired" {
  const now = new Date();
  const daysDiff = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysDiff < 0) return "expired";
  if (daysDiff <= 3) return "warning";
  return "good";
}

export default function Home() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  const { data: inventory = [], isLoading: isLoadingInventory } = useQuery<InventoryItemType[]>({
    queryKey: ["/api/inventory"],
  });

  const { data: mealPlans = [], isLoading: isLoadingMeals } = useQuery<MealPlan[]>({
    queryKey: ["/api/meal-plans"],
    enabled: true,
  });

  const { data: caloriesData } = useQuery<{ totalCalories: number }>({
    queryKey: ["/api/meal-plans/calories"],
  });

  const { data: streakData } = useQuery<{ currentStreak: number; longestStreak: number }>({
    queryKey: ["/api/achievements/streak"],
  });

  const todaysMeals = mealPlans
    .filter(plan => !plan.isCompleted && isSameDay(new Date(plan.date), today))
    .slice(0, 3);

  const expiringItems = inventory
    .filter(item => {
      if (!item.expiryDate) return false;
      const expiryDate = new Date(item.expiryDate);
      const daysDiff = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff >= 0 && daysDiff <= 3;
    })
    .sort((a, b) => new Date(a.expiryDate!).getTime() - new Date(b.expiryDate!).getTime())
    .slice(0, 5);

  const totalCalories = caloriesData?.totalCalories || 0;
  const calorieGoal = user?.calorieGoal || 2000;
  const currentStreak = streakData?.currentStreak || 0;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-primary" data-testid="text-app-title">EcoMeal AI</h1>
            <p className="text-xs text-muted-foreground">Smart Kitchen Assistant</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard 
            icon={Flame} 
            label="Calories Today" 
            value={totalCalories.toLocaleString()} 
            trend={`of ${calorieGoal.toLocaleString()} goal`} 
            variant="default" 
          />
          <StatCard 
            icon={AlertCircle} 
            label="Expiring Soon" 
            value={expiringItems.length.toString()} 
            trend="items" 
            variant="warning" 
          />
          <StatCard 
            icon={Package} 
            label="Total Items" 
            value={inventory.length.toString()} 
            trend="in inventory" 
            variant="default" 
          />
          <StatCard 
            icon={Flame} 
            label="Waste Streak" 
            value={currentStreak.toString()} 
            trend="days" 
            variant="success" 
          />
        </div>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Today's Meals</h2>
          </div>
          {isLoadingMeals ? (
            <div className="grid md:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-64" />
              ))}
            </div>
          ) : todaysMeals.length > 0 ? (
            <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 md:grid md:grid-cols-3 md:overflow-visible">
              {todaysMeals.map((meal) => (
                <div key={meal.id} className="flex-shrink-0 w-72 snap-start md:w-auto">
                  <RecipeCard
                    id={meal.id}
                    image={placeholderMealImage}
                    title={meal.title}
                    prepTime={meal.prepTime || 0}
                    calories={meal.calories || 0}
                    onClick={() => {}}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No meals planned for today</p>
              <p className="text-sm mt-2">Generate a meal plan to get started</p>
            </div>
          )}
        </section>

        {expiringItems.length > 0 && (
          <section className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-500" />
              <h2 className="text-lg font-semibold">Expiring Soon</h2>
            </div>
            <div className="space-y-2">
              {expiringItems.map((item) => (
                <InventoryItem
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  quantity={item.quantity || ""}
                  category={item.category as "fridge" | "freezer" | "pantry"}
                  expiryDate={format(new Date(item.expiryDate!), "MMM d")}
                  expiryStatus={getExpiryStatus(new Date(item.expiryDate!))}
                  onClick={() => {}}
                />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <QuickActionButton icon={Camera} label="Scan Receipt" onClick={() => {}} />
            <QuickActionButton icon={Plus} label="Add Item" onClick={() => {}} />
            <QuickActionButton icon={CalendarPlus} label="Plan Meals" onClick={() => {}} />
            <QuickActionButton icon={ShoppingCart} label="Shopping List" onClick={() => {}} />
          </div>
        </section>
      </div>
    </div>
  );
}
