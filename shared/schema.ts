import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  dietaryPreferences: text("dietary_preferences").array(),
  allergies: text("allergies").array(),
  calorieGoal: integer("calorie_goal").default(2000),
  hasUsedReceiptScanner: boolean("has_used_receipt_scanner").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const updateUserSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  profileImageUrl: z.string().optional(),
  dietaryPreferences: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
  calorieGoal: z.number().int().positive().optional(),
  hasUsedReceiptScanner: z.boolean().optional(),
});

export type UpsertUser = typeof users.$inferInsert;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type User = typeof users.$inferSelect;

export const inventoryItems = pgTable("inventory_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  quantity: text("quantity").notNull(),
  unit: text("unit"),
  category: text("category").notNull(),
  expiryDate: timestamp("expiry_date"),
  addedAt: timestamp("added_at").defaultNow().notNull(),
  status: text("status").notNull().default("available"),
});

export const insertInventoryItemSchema = createInsertSchema(inventoryItems).omit({
  id: true,
  userId: true,
  addedAt: true,
});

export const updateInventoryItemSchema = insertInventoryItemSchema.partial();

export type InsertInventoryItem = z.infer<typeof insertInventoryItemSchema>;
export type UpdateInventoryItem = z.infer<typeof updateInventoryItemSchema>;
export type InventoryItem = typeof inventoryItems.$inferSelect;

export const recipes = pgTable("recipes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  ingredients: jsonb("ingredients").notNull(),
  instructions: text("instructions").array().notNull(),
  prepTime: integer("prep_time").notNull(),
  cookTime: integer("cook_time"),
  servings: integer("servings").default(1),
  calories: integer("calories"),
  imageUrl: text("image_url"),
  category: text("category"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertRecipeSchema = createInsertSchema(recipes).omit({
  id: true,
  createdAt: true,
});

export type InsertRecipe = z.infer<typeof insertRecipeSchema>;
export type Recipe = typeof recipes.$inferSelect;

export const mealPlans = pgTable("meal_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  recipeId: varchar("recipe_id").references(() => recipes.id, { onDelete: "set null" }),
  date: timestamp("date").notNull(),
  mealType: text("meal_type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  ingredients: jsonb("ingredients"),
  instructions: text("instructions").array(),
  prepTime: integer("prep_time"),
  cookTime: integer("cook_time"),
  calories: integer("calories"),
  usedInventoryItems: text("used_inventory_items").array(),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMealPlanSchema = createInsertSchema(mealPlans).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export const updateMealPlanSchema = insertMealPlanSchema.partial();

export type InsertMealPlan = z.infer<typeof insertMealPlanSchema>;
export type UpdateMealPlan = z.infer<typeof updateMealPlanSchema>;
export type MealPlan = typeof mealPlans.$inferSelect;

export const wasteLog = pgTable("waste_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  itemName: text("item_name").notNull(),
  category: text("category"),
  reason: text("reason").notNull(),
  quantity: text("quantity"),
  estimatedValue: integer("estimated_value"),
  loggedAt: timestamp("logged_at").defaultNow().notNull(),
});

export const insertWasteLogSchema = createInsertSchema(wasteLog).omit({
  id: true,
  userId: true,
  loggedAt: true,
});

export type InsertWasteLog = z.infer<typeof insertWasteLogSchema>;
export type WasteLog = typeof wasteLog.$inferSelect;

export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  unlockedAt: true,
});

export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = typeof achievements.$inferSelect;

export const shoppingList = pgTable("shopping_list", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  itemName: text("item_name").notNull(),
  quantity: text("quantity"),
  isPurchased: boolean("is_purchased").default(false),
  addedAt: timestamp("added_at").defaultNow().notNull(),
});

export const insertShoppingListSchema = createInsertSchema(shoppingList).omit({
  id: true,
  addedAt: true,
});

export type InsertShoppingList = z.infer<typeof insertShoppingListSchema>;
export type ShoppingList = typeof shoppingList.$inferSelect;
