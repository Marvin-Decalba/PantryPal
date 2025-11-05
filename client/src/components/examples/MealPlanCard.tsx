import { MealPlanCard } from "../MealPlanCard";
import breakfastImage from "@assets/generated_images/Breakfast_avocado_toast_photo_37024f80.png";

export default function MealPlanCardExample() {
  return (
    <div className="p-4 max-w-md space-y-3">
      <MealPlanCard
        id="1"
        mealType="breakfast"
        title="Avocado Toast with Eggs"
        image={breakfastImage}
        prepTime={15}
        calories={380}
        onClick={() => console.log("Meal clicked")}
        onMarkComplete={() => console.log("Mark complete")}
      />
      <MealPlanCard
        id="2"
        mealType="lunch"
        title="Mediterranean Quinoa Bowl"
        image={breakfastImage}
        prepTime={25}
        calories={450}
        isCompleted={true}
        onClick={() => console.log("Meal clicked")}
      />
    </div>
  );
}
