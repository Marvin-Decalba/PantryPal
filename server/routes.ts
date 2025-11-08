import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertInventoryItemSchema, 
  updateInventoryItemSchema,
  updateUserSchema,
  insertMealPlanSchema,
  updateMealPlanSchema,
  insertWasteLogSchema,
} from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import multer from "multer";
import { scanReceipt } from "./receiptScanner";
import { generateMealPlan } from "./mealPlanner";
import { checkAndUnlockAchievements, calculateStreak, ACHIEVEMENT_DEFINITIONS } from "./achievements";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.patch('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validation = updateUserSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: fromZodError(validation.error).toString() 
        });
      }
      const user = await storage.updateUser(userId, validation.data);
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Inventory routes
  app.get('/api/inventory', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const items = await storage.getInventoryItems(userId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  app.get('/api/inventory/:id', isAuthenticated, async (req: any, res) => {
    try {
      const item = await storage.getInventoryItem(req.params.id);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      if (item.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Forbidden" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching inventory item:", error);
      res.status(500).json({ message: "Failed to fetch item" });
    }
  });

  app.post('/api/inventory', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validation = insertInventoryItemSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: fromZodError(validation.error).toString() 
        });
      }
      const item = await storage.createInventoryItem(validation.data, userId);
      res.json(item);
    } catch (error) {
      console.error("Error creating inventory item:", error);
      res.status(500).json({ message: "Failed to create item" });
    }
  });

  app.patch('/api/inventory/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existing = await storage.getInventoryItem(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Item not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const validation = updateInventoryItemSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: fromZodError(validation.error).toString() 
        });
      }
      const item = await storage.updateInventoryItem(req.params.id, validation.data);
      res.json(item);
    } catch (error) {
      console.error("Error updating inventory item:", error);
      res.status(500).json({ message: "Failed to update item" });
    }
  });

  app.delete('/api/inventory/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existing = await storage.getInventoryItem(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Item not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      await storage.deleteInventoryItem(req.params.id);
      res.json({ message: "Item deleted successfully" });
    } catch (error) {
      console.error("Error deleting inventory item:", error);
      res.status(500).json({ message: "Failed to delete item" });
    }
  });

  // Receipt scanning route
  app.post('/api/scan-receipt', isAuthenticated, upload.single('receipt'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      const items = await scanReceipt(req.file.buffer, req.file.mimetype);
      
      // Mark that user has used receipt scanner
      const user = await storage.getUser(userId);
      if (user && !user.hasUsedReceiptScanner) {
        await storage.updateUser(userId, { hasUsedReceiptScanner: true });
      }
      
      res.json({ items });
    } catch (error: any) {
      console.error("Error scanning receipt:", error);
      const message = error?.message || "Failed to scan receipt";
      res.status(500).json({ message });
    }
  });

  // Meal planning routes
  app.post('/api/meal-plans/generate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { days = 7 } = req.body;

      if (days < 1 || days > 14) {
        return res.status(400).json({ message: "Days must be between 1 and 14" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const inventoryItems = await storage.getInventoryItems(userId);
      const meals = await generateMealPlan(user, inventoryItems, days);

      // Save generated meals to database
      const savedMeals = [];
      for (const meal of meals) {
        const saved = await storage.createMealPlan({
          date: new Date(meal.date),
          mealType: meal.mealType,
          title: meal.title,
          description: meal.description,
          ingredients: meal.ingredients,
          instructions: meal.instructions,
          prepTime: meal.prepTime,
          cookTime: meal.cookTime,
          calories: meal.calories,
          usedInventoryItems: meal.usedInventoryItems,
          isCompleted: false,
        }, userId);
        savedMeals.push(saved);
      }

      res.json({ meals: savedMeals });
    } catch (error: any) {
      console.error("Error generating meal plan:", error);
      const message = error?.message || "Failed to generate meal plan";
      res.status(500).json({ message });
    }
  });

  app.get('/api/meal-plans', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({ message: "startDate and endDate are required" });
      }

      const meals = await storage.getMealPlans(
        userId,
        new Date(startDate),
        new Date(endDate)
      );
      res.json(meals);
    } catch (error) {
      console.error("Error fetching meal plans:", error);
      res.status(500).json({ message: "Failed to fetch meal plans" });
    }
  });

  app.patch('/api/meal-plans/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existing = await storage.getMealPlans(
        userId,
        new Date(0),
        new Date('2100-01-01')
      );
      const meal = existing.find(m => m.id === req.params.id);
      
      if (!meal) {
        return res.status(404).json({ message: "Meal plan not found" });
      }

      const validation = updateMealPlanSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: fromZodError(validation.error).toString() 
        });
      }

      // Handle completion status changes
      if (validation.data.isCompleted !== undefined) {
        if (validation.data.isCompleted && !meal.isCompleted) {
          // Marking as completed - update inventory
          if (meal.ingredients && Array.isArray(meal.ingredients)) {
            // Fetch all inventory items once
            const inventoryItems = await storage.getInventoryItems(userId);
            
            for (const ingredient of meal.ingredients as any[]) {
              const ingredientName = ingredient.name;
              const ingredientAmount = ingredient.amount || "1";
              
              const matchingItem = inventoryItems.find(
                item => item.name.toLowerCase() === ingredientName.toLowerCase()
              );
              
              if (matchingItem && matchingItem.quantity) {
                const currentQty = parseFloat(matchingItem.quantity);
                // Extract numeric value from amount (e.g., "2 cups" → 2, "0.5 kg" → 0.5)
                const amountMatch = ingredientAmount.match(/^[\d.]+/);
                const amountToDeduct = amountMatch ? parseFloat(amountMatch[0]) : 1;
                
                if (!isNaN(currentQty) && !isNaN(amountToDeduct)) {
                  const newQty = Math.max(0, currentQty - amountToDeduct);
                  await storage.updateInventoryItem(matchingItem.id, {
                    quantity: newQty.toString()
                  });
                }
              }
            }
          }
          validation.data.completedAt = new Date();
        } else if (!validation.data.isCompleted && meal.isCompleted) {
          // Unmarking as completed - restore inventory
          if (meal.ingredients && Array.isArray(meal.ingredients)) {
            // Fetch all inventory items once
            const inventoryItems = await storage.getInventoryItems(userId);
            
            for (const ingredient of meal.ingredients as any[]) {
              const ingredientName = ingredient.name;
              const ingredientAmount = ingredient.amount || "1";
              
              const matchingItem = inventoryItems.find(
                item => item.name.toLowerCase() === ingredientName.toLowerCase()
              );
              
              if (matchingItem && matchingItem.quantity) {
                const currentQty = parseFloat(matchingItem.quantity);
                // Extract numeric value from amount
                const amountMatch = ingredientAmount.match(/^[\d.]+/);
                const amountToRestore = amountMatch ? parseFloat(amountMatch[0]) : 1;
                
                if (!isNaN(currentQty) && !isNaN(amountToRestore)) {
                  const newQty = currentQty + amountToRestore;
                  await storage.updateInventoryItem(matchingItem.id, {
                    quantity: newQty.toString()
                  });
                }
              }
            }
          }
          validation.data.completedAt = null;
        }
      }

      const updated = await storage.updateMealPlan(req.params.id, validation.data);
      res.json(updated);
    } catch (error) {
      console.error("Error updating meal plan:", error);
      res.status(500).json({ message: "Failed to update meal plan" });
    }
  });

  app.delete('/api/meal-plans/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existing = await storage.getMealPlans(
        userId,
        new Date(0),
        new Date('2100-01-01')
      );
      const meal = existing.find(m => m.id === req.params.id);
      
      if (!meal) {
        return res.status(404).json({ message: "Meal plan not found" });
      }

      await storage.deleteMealPlan(req.params.id);
      res.json({ message: "Meal plan deleted successfully" });
    } catch (error) {
      console.error("Error deleting meal plan:", error);
      res.status(500).json({ message: "Failed to delete meal plan" });
    }
  });

  app.get('/api/meal-tracking/daily-calories', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date } = req.query;

      if (!date) {
        return res.status(400).json({ message: "date parameter is required" });
      }

      const targetDate = new Date(date);
      const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

      const meals = await storage.getMealPlans(userId, startOfDay, endOfDay);
      
      const totalCalories = meals
        .filter(m => m.isCompleted)
        .reduce((sum, meal) => sum + (meal.calories || 0), 0);

      const plannedCalories = meals
        .reduce((sum, meal) => sum + (meal.calories || 0), 0);

      res.json({
        date: date,
        totalCalories,
        plannedCalories,
        completedMeals: meals.filter(m => m.isCompleted).length,
        totalMeals: meals.length,
        meals: meals.map(m => ({
          id: m.id,
          title: m.title,
          mealType: m.mealType,
          calories: m.calories,
          isCompleted: m.isCompleted,
          completedAt: m.completedAt
        }))
      });
    } catch (error) {
      console.error("Error fetching daily calories:", error);
      res.status(500).json({ message: "Failed to fetch daily calories" });
    }
  });

  // Waste tracking routes
  app.post('/api/waste-log', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const validation = insertWasteLogSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: fromZodError(validation.error).toString() 
        });
      }

      const wasteEntry = await storage.createWasteLog(validation.data, userId);
      res.json(wasteEntry);
    } catch (error) {
      console.error("Error logging waste:", error);
      res.status(500).json({ message: "Failed to log waste" });
    }
  });

  app.get('/api/waste-log', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { startDate, endDate } = req.query;

      const start = startDate ? new Date(startDate) : undefined;
      const end = endDate ? new Date(endDate) : undefined;

      const wasteLog = await storage.getWasteLog(userId, start, end);
      res.json(wasteLog);
    } catch (error) {
      console.error("Error fetching waste log:", error);
      res.status(500).json({ message: "Failed to fetch waste log" });
    }
  });

  app.get('/api/waste-stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({ message: "startDate and endDate are required" });
      }

      const stats = await storage.getWasteStats(
        userId,
        new Date(startDate),
        new Date(endDate)
      );
      res.json(stats);
    } catch (error) {
      console.error("Error fetching waste stats:", error);
      res.status(500).json({ message: "Failed to fetch waste statistics" });
    }
  });

  // Achievement and streak routes
  app.get('/api/achievements', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userAchievements = await storage.getUserAchievements(userId);
      
      // Map achievements to include definitions
      const achievementsWithDetails = userAchievements.map(achievement => {
        const definition = ACHIEVEMENT_DEFINITIONS.find(def => def.id === achievement.type);
        return {
          ...achievement,
          ...definition
        };
      });

      res.json({
        achievements: achievementsWithDetails,
        totalUnlocked: userAchievements.length,
        totalAvailable: ACHIEVEMENT_DEFINITIONS.length
      });
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.post('/api/achievements/check', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const newlyUnlocked = await checkAndUnlockAchievements(userId);
      
      res.json({
        newlyUnlocked,
        count: newlyUnlocked.length
      });
    } catch (error) {
      console.error("Error checking achievements:", error);
      res.status(500).json({ message: "Failed to check achievements" });
    }
  });

  app.get('/api/streak', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const streakData = await calculateStreak(userId);
      
      res.json(streakData);
    } catch (error) {
      console.error("Error calculating streak:", error);
      res.status(500).json({ message: "Failed to calculate streak" });
    }
  });

  // Shopping list routes
  app.post('/api/shopping-list/generate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const { generateShoppingList, addLowStockItems } = await import('./shoppingListGenerator');
      
      await generateShoppingList(userId, storage);
      
      await addLowStockItems(userId, storage);
      
      const updatedList = await storage.getShoppingList(userId);
      
      res.json({ 
        message: "Shopping list generated successfully",
        items: updatedList
      });
    } catch (error) {
      console.error("Error generating shopping list:", error);
      res.status(500).json({ message: "Failed to generate shopping list" });
    }
  });

  app.get('/api/shopping-list', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const items = await storage.getShoppingList(userId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching shopping list:", error);
      res.status(500).json({ message: "Failed to fetch shopping list" });
    }
  });

  app.post('/api/shopping-list', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const validation = insertShoppingListSchema.omit({ userId: true }).safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: fromZodError(validation.error).toString() 
        });
      }

      const item = await storage.createShoppingListItem({
        ...validation.data,
        userId
      });
      
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating shopping list item:", error);
      res.status(500).json({ message: "Failed to create shopping list item" });
    }
  });

  app.patch('/api/shopping-list/:id', isAuthenticated, async (req: any, res) => {
    try {
      const itemId = req.params.id;

      const validation = updateShoppingListSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: fromZodError(validation.error).toString() 
        });
      }

      const updated = await storage.updateShoppingListItem(itemId, validation.data);
      
      if (!updated) {
        return res.status(404).json({ message: "Shopping list item not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating shopping list item:", error);
      res.status(500).json({ message: "Failed to update shopping list item" });
    }
  });

  app.delete('/api/shopping-list/:id', isAuthenticated, async (req: any, res) => {
    try {
      const itemId = req.params.id;

      const deleted = await storage.deleteShoppingListItem(itemId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Shopping list item not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting shopping list item:", error);
      res.status(500).json({ message: "Failed to delete shopping list item" });
    }
  });

  // User preference routes
  app.get('/api/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.patch('/api/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const validation = updateUserSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: fromZodError(validation.error).toString() 
        });
      }

      const updated = await storage.updateUser(userId, validation.data);
      
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Multer error handling middleware
  app.use((error: any, req: any, res: any, next: any) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: "File size too large. Maximum size is 10MB" });
      }
      return res.status(400).json({ message: error.message });
    } else if (error) {
      return res.status(400).json({ message: error.message });
    }
    next();
  });

  const httpServer = createServer(app);

  return httpServer;
}
