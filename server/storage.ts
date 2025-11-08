import { db } from "./db";
import {
  type User,
  type UpsertUser,
  type UpdateUser,
  type InventoryItem,
  type InsertInventoryItem,
  type UpdateInventoryItem,
  type Recipe,
  type InsertRecipe,
  type MealPlan,
  type InsertMealPlan,
  type UpdateMealPlan,
  type WasteLog,
  type InsertWasteLog,
  type Achievement,
  type InsertAchievement,
  type ShoppingList,
  type InsertShoppingList,
  users,
  inventoryItems,
  recipes,
  mealPlans,
  wasteLog,
  achievements,
  shoppingList,
} from "@shared/schema";
import { eq, and, gte, lte, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: UpdateUser): Promise<User | undefined>;

  // Inventory methods
  getInventoryItems(userId: string): Promise<InventoryItem[]>;
  getInventoryItem(id: string): Promise<InventoryItem | undefined>;
  createInventoryItem(item: InsertInventoryItem, userId: string): Promise<InventoryItem>;
  updateInventoryItem(id: string, updates: UpdateInventoryItem): Promise<InventoryItem | undefined>;
  deleteInventoryItem(id: string): Promise<void>;
  getExpiringItems(userId: string, daysAhead: number): Promise<InventoryItem[]>;

  // Recipe methods
  getRecipes(): Promise<Recipe[]>;
  getRecipe(id: string): Promise<Recipe | undefined>;
  createRecipe(recipe: InsertRecipe): Promise<Recipe>;

  // Meal plan methods
  getMealPlans(userId: string, startDate: Date, endDate: Date): Promise<MealPlan[]>;
  createMealPlan(mealPlan: InsertMealPlan, userId: string): Promise<MealPlan>;
  updateMealPlan(id: string, updates: UpdateMealPlan): Promise<MealPlan | undefined>;
  deleteMealPlan(id: string): Promise<void>;

  // Waste log methods
  getWasteLog(userId: string, startDate?: Date, endDate?: Date): Promise<WasteLog[]>;
  createWasteLog(log: InsertWasteLog, userId: string): Promise<WasteLog>;
  getWasteStats(userId: string, startDate: Date, endDate: Date): Promise<{
    totalItems: number;
    totalValue: number;
    byReason: { reason: string; count: number; value: number }[];
    byCategory: { category: string; count: number; value: number }[];
    trend: { date: string; count: number; value: number }[];
  }>;

  // Achievement methods
  getUserAchievements(userId: string): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;

  // Shopping list methods
  getShoppingList(userId: string): Promise<ShoppingList[]>;
  createShoppingListItem(item: InsertShoppingList): Promise<ShoppingList>;
  updateShoppingListItem(id: string, updates: Partial<InsertShoppingList>): Promise<ShoppingList | undefined>;
  deleteShoppingListItem(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: UpdateUser): Promise<User | undefined> {
    const [user] = await db.update(users).set({
      ...updates,
      updatedAt: new Date(),
    }).where(eq(users.id, id)).returning();
    return user;
  }

  // Inventory methods
  async getInventoryItems(userId: string): Promise<InventoryItem[]> {
    return await db.select().from(inventoryItems).where(eq(inventoryItems.userId, userId)).orderBy(asc(inventoryItems.expiryDate));
  }

  async getInventoryItem(id: string): Promise<InventoryItem | undefined> {
    const [item] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, id));
    return item;
  }

  async createInventoryItem(item: InsertInventoryItem, userId: string): Promise<InventoryItem> {
    const [created] = await db.insert(inventoryItems).values({
      ...item,
      userId,
    }).returning();
    return created;
  }

  async updateInventoryItem(id: string, updates: UpdateInventoryItem): Promise<InventoryItem | undefined> {
    const [updated] = await db.update(inventoryItems).set(updates).where(eq(inventoryItems.id, id)).returning();
    return updated;
  }

  async deleteInventoryItem(id: string): Promise<void> {
    await db.delete(inventoryItems).where(eq(inventoryItems.id, id));
  }

  async getExpiringItems(userId: string, daysAhead: number): Promise<InventoryItem[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);
    
    return await db.select().from(inventoryItems)
      .where(
        and(
          eq(inventoryItems.userId, userId),
          eq(inventoryItems.status, "available"),
          gte(inventoryItems.expiryDate, now),
          lte(inventoryItems.expiryDate, futureDate)
        )
      )
      .orderBy(asc(inventoryItems.expiryDate));
  }

  // Recipe methods
  async getRecipes(): Promise<Recipe[]> {
    return await db.select().from(recipes).orderBy(desc(recipes.createdAt));
  }

  async getRecipe(id: string): Promise<Recipe | undefined> {
    const [recipe] = await db.select().from(recipes).where(eq(recipes.id, id));
    return recipe;
  }

  async createRecipe(recipe: InsertRecipe): Promise<Recipe> {
    const [created] = await db.insert(recipes).values(recipe).returning();
    return created;
  }

  // Meal plan methods
  async getMealPlans(userId: string, startDate: Date, endDate: Date): Promise<MealPlan[]> {
    return await db.select().from(mealPlans)
      .where(
        and(
          eq(mealPlans.userId, userId),
          gte(mealPlans.date, startDate),
          lte(mealPlans.date, endDate)
        )
      )
      .orderBy(asc(mealPlans.date));
  }

  async createMealPlan(mealPlan: InsertMealPlan, userId: string): Promise<MealPlan> {
    const [created] = await db.insert(mealPlans).values({
      ...mealPlan,
      userId,
    }).returning();
    return created;
  }

  async updateMealPlan(id: string, updates: UpdateMealPlan): Promise<MealPlan | undefined> {
    const [updated] = await db.update(mealPlans).set(updates).where(eq(mealPlans.id, id)).returning();
    return updated;
  }

  async deleteMealPlan(id: string): Promise<void> {
    await db.delete(mealPlans).where(eq(mealPlans.id, id));
  }

  // Waste log methods
  async getWasteLog(userId: string, startDate?: Date, endDate?: Date): Promise<WasteLog[]> {
    if (startDate && endDate) {
      return await db.select().from(wasteLog)
        .where(
          and(
            eq(wasteLog.userId, userId),
            gte(wasteLog.loggedAt, startDate),
            lte(wasteLog.loggedAt, endDate)
          )
        )
        .orderBy(desc(wasteLog.loggedAt));
    }
    return await db.select().from(wasteLog)
      .where(eq(wasteLog.userId, userId))
      .orderBy(desc(wasteLog.loggedAt));
  }

  async createWasteLog(log: InsertWasteLog, userId: string): Promise<WasteLog> {
    const [created] = await db.insert(wasteLog).values({
      ...log,
      userId,
    }).returning();
    return created;
  }

  async getWasteStats(userId: string, startDate: Date, endDate: Date): Promise<{
    totalItems: number;
    totalValue: number;
    byReason: { reason: string; count: number; value: number }[];
    byCategory: { category: string; count: number; value: number }[];
    trend: { date: string; count: number; value: number }[];
  }> {
    const logs = await this.getWasteLog(userId, startDate, endDate);

    const totalItems = logs.length;
    const totalValue = logs.reduce((sum, log) => sum + (log.estimatedValue || 0), 0);

    // Group by reason
    const reasonMap = new Map<string, { count: number; value: number }>();
    logs.forEach(log => {
      const existing = reasonMap.get(log.reason) || { count: 0, value: 0 };
      reasonMap.set(log.reason, {
        count: existing.count + 1,
        value: existing.value + (log.estimatedValue || 0)
      });
    });
    const byReason = Array.from(reasonMap.entries()).map(([reason, data]) => ({
      reason,
      ...data
    }));

    // Group by category
    const categoryMap = new Map<string, { count: number; value: number }>();
    logs.forEach(log => {
      const category = log.category || 'Other';
      const existing = categoryMap.get(category) || { count: 0, value: 0 };
      categoryMap.set(category, {
        count: existing.count + 1,
        value: existing.value + (log.estimatedValue || 0)
      });
    });
    const byCategory = Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      ...data
    }));

    // Calculate daily trend
    const dateMap = new Map<string, { count: number; value: number }>();
    logs.forEach(log => {
      const date = log.loggedAt.toISOString().split('T')[0];
      const existing = dateMap.get(date) || { count: 0, value: 0 };
      dateMap.set(date, {
        count: existing.count + 1,
        value: existing.value + (log.estimatedValue || 0)
      });
    });
    const trend = Array.from(dateMap.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalItems,
      totalValue,
      byReason,
      byCategory,
      trend
    };
  }

  // Achievement methods
  async getUserAchievements(userId: string): Promise<Achievement[]> {
    return await db.select().from(achievements)
      .where(eq(achievements.userId, userId))
      .orderBy(desc(achievements.unlockedAt));
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const [created] = await db.insert(achievements).values(achievement).returning();
    return created;
  }

  // Shopping list methods
  async getShoppingList(userId: string): Promise<ShoppingList[]> {
    return await db.select().from(shoppingList)
      .where(eq(shoppingList.userId, userId))
      .orderBy(asc(shoppingList.addedAt));
  }

  async createShoppingListItem(item: InsertShoppingList): Promise<ShoppingList> {
    const [created] = await db.insert(shoppingList).values(item).returning();
    return created;
  }

  async updateShoppingListItem(id: string, updates: Partial<InsertShoppingList>): Promise<ShoppingList | undefined> {
    const [updated] = await db.update(shoppingList).set(updates).where(eq(shoppingList.id, id)).returning();
    return updated;
  }

  async deleteShoppingListItem(id: string): Promise<boolean> {
    const result = await db.delete(shoppingList).where(eq(shoppingList.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }
}

export const storage = new DatabaseStorage();
