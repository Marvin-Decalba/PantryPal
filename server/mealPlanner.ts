import OpenAI from "openai";
import { z } from "zod";
import type { InventoryItem, User } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const generatedMealSchema = z.object({
  date: z.string(),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  title: z.string(),
  description: z.string().optional(),
  ingredients: z.array(z.string()),
  instructions: z.array(z.string()),
  prepTime: z.number(),
  cookTime: z.number().optional(),
  calories: z.number(),
  usedInventoryItems: z.array(z.string()),
});

const mealPlanResponseSchema = z.object({
  meals: z.array(generatedMealSchema),
});

export type GeneratedMeal = z.infer<typeof generatedMealSchema>;

export async function generateMealPlan(
  user: User,
  inventoryItems: InventoryItem[],
  days: number = 7
): Promise<GeneratedMeal[]> {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Build context about user and inventory
    const userContext = `
User Profile:
- Dietary Preferences: ${user.dietaryPreferences?.join(", ") || "None specified"}
- Allergies: ${user.allergies?.join(", ") || "None"}
- Daily Calorie Goal: ${user.calorieGoal || 2000} calories

Available Inventory (${inventoryItems.length} items):
${inventoryItems.map(item => `- ${item.name}: ${item.quantity} ${item.unit || ""} (expires: ${item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : "unknown"})`).join("\n")}
`;

    const prompt = `You are a professional meal planner and nutritionist. Create a ${days}-day meal plan for the user.

${userContext}

Requirements:
1. Generate meals for the next ${days} days starting from ${today}
2. Each day should include breakfast, lunch, and dinner
3. Prioritize using ingredients from the user's inventory, especially items expiring soon
4. Respect dietary preferences and allergies
5. Try to meet the daily calorie goal across all meals
6. Create varied, nutritious, and realistic meals
7. Include detailed cooking instructions

For each meal, provide:
- date: ISO date string (e.g., "${today}")
- mealType: "breakfast", "lunch", or "dinner"
- title: descriptive meal name
- description: brief description (optional)
- ingredients: array of ingredient strings with quantities
- instructions: step-by-step cooking instructions
- prepTime: preparation time in minutes
- cookTime: cooking time in minutes (optional)
- calories: estimated calories
- usedInventoryItems: array of inventory item names used from the available inventory

Return a JSON object with a "meals" array containing all generated meals.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 4000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from OpenAI");
    }

    // Parse and validate the response
    const parsed = JSON.parse(content);
    const validation = mealPlanResponseSchema.safeParse(parsed);

    if (!validation.success) {
      console.error("Invalid meal plan response:", validation.error);
      throw new Error("Invalid response format from AI");
    }

    return validation.data.meals;
  } catch (error) {
    console.error("Error generating meal plan:", error);
    if (error instanceof SyntaxError) {
      throw new Error("Failed to parse AI response");
    }
    throw error;
  }
}
