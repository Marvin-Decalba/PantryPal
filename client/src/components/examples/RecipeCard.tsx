import { RecipeCard } from "../RecipeCard";
import mealImage from "@assets/generated_images/Healthy_meal_bowl_photo_3f91f22b.png";

export default function RecipeCardExample() {
  return (
    <div className="p-4 max-w-sm">
      <RecipeCard
        id="1"
        image={mealImage}
        title="Mediterranean Quinoa Bowl"
        prepTime={25}
        calories={420}
        onClick={() => console.log("Recipe clicked")}
      />
    </div>
  );
}
