import { useState } from "react";
import { Camera, Plus, CalendarPlus, ShoppingCart, AlertCircle, Flame, Package } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { RecipeCard } from "@/components/RecipeCard";
import { QuickActionButton } from "@/components/QuickActionButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InventoryItem } from "@/components/InventoryItem";
import mealImage1 from "@assets/generated_images/Healthy_meal_bowl_photo_3f91f22b.png";
import mealImage2 from "@assets/generated_images/Breakfast_avocado_toast_photo_37024f80.png";
import mealImage3 from "@assets/generated_images/Vegetable_stir-fry_photo_adf2e4e0.png";

export default function Home() {
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null);

  const todaysMeals = [
    { id: "1", image: mealImage2, title: "Avocado Toast with Eggs", prepTime: 15, calories: 380 },
    { id: "2", image: mealImage1, title: "Mediterranean Quinoa Bowl", prepTime: 25, calories: 420 },
    { id: "3", image: mealImage3, title: "Vegetable Stir-Fry", prepTime: 20, calories: 350 },
  ];

  const expiringItems = [
    { id: "1", name: "Fresh Spinach", quantity: "1 bunch", category: "fridge" as const, expiryDate: "Jan 10", expiryStatus: "warning" as const },
    { id: "2", name: "Greek Yogurt", quantity: "500g", category: "fridge" as const, expiryDate: "Jan 9", expiryStatus: "warning" as const },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-primary">EcoMeal AI</h1>
            <p className="text-xs text-muted-foreground">Smart Kitchen Assistant</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Flame} label="Calories Today" value="1,420" trend="of 2,000 goal" variant="default" />
          <StatCard icon={AlertCircle} label="Expiring Soon" value="3" trend="items" variant="warning" />
          <StatCard icon={Package} label="Total Items" value="24" trend="in inventory" variant="default" />
          <StatCard icon={Flame} label="Waste Streak" value="12" trend="days" variant="success" />
        </div>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Today's Meals</h2>
            <button className="text-sm text-primary font-medium hover-elevate px-2 py-1 rounded" data-testid="link-view-all-meals">
              View All
            </button>
          </div>
          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 md:grid md:grid-cols-3 md:overflow-visible">
            {todaysMeals.map((meal) => (
              <div key={meal.id} className="flex-shrink-0 w-72 snap-start md:w-auto">
                <RecipeCard
                  {...meal}
                  onClick={() => setSelectedRecipe(meal.id)}
                />
              </div>
            ))}
          </div>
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
                  {...item}
                  onClick={() => console.log("Item clicked:", item.name)}
                />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <QuickActionButton icon={Camera} label="Scan Receipt" onClick={() => console.log("Scan receipt")} />
            <QuickActionButton icon={Plus} label="Add Item" onClick={() => console.log("Add item")} />
            <QuickActionButton icon={CalendarPlus} label="Plan Meals" onClick={() => console.log("Plan meals")} />
            <QuickActionButton icon={ShoppingCart} label="Shopping List" onClick={() => console.log("Shopping list")} />
          </div>
        </section>
      </div>
    </div>
  );
}
