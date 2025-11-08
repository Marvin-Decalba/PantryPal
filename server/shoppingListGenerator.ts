import type { IStorage } from "./storage";

interface IngredientNeed {
  name: string;
  totalNeeded: number;
  unit: string;
  currentAmount: number;
  shortfall: number;
}

interface ParsedQuantity {
  amount: number;
  unit: string;
}

function parseQuantity(quantityStr: string): ParsedQuantity {
  const match = quantityStr.match(/^([\d.]+)\s*([a-zA-Z]*)/);
  if (match) {
    return {
      amount: parseFloat(match[1]) || 0,
      unit: match[2].toLowerCase() || 'unit'
    };
  }
  return { amount: 0, unit: 'unit' };
}

export async function generateShoppingList(userId: string, storage: IStorage): Promise<void> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  
  const inventory = await storage.getInventoryItems(userId);
  const mealPlans = await storage.getMealPlans(userId, today, nextWeek);
  
  const activePlans = mealPlans.filter(plan => !plan.isCompleted);
  
  if (activePlans.length === 0) {
    return;
  }

  const ingredientNeeds = new Map<string, IngredientNeed>();

  for (const plan of activePlans) {
    if (!plan.ingredients || !Array.isArray(plan.ingredients)) {
      continue;
    }

    for (const ingredient of plan.ingredients) {
      if (!ingredient.item || !ingredient.amount) {
        continue;
      }

      const itemName = ingredient.item.toLowerCase().trim();
      const parsed = parseQuantity(ingredient.amount);

      if (ingredientNeeds.has(itemName)) {
        const existing = ingredientNeeds.get(itemName)!;
        existing.totalNeeded += parsed.amount;
      } else {
        ingredientNeeds.set(itemName, {
          name: itemName,
          totalNeeded: parsed.amount,
          unit: parsed.unit,
          currentAmount: 0,
          shortfall: parsed.amount
        });
      }
    }
  }

  for (const need of Array.from(ingredientNeeds.values())) {
    const inventoryItem = inventory.find(
      item => item.name.toLowerCase().trim() === need.name
    );
    
    if (inventoryItem && inventoryItem.quantity) {
      const parsed = parseQuantity(inventoryItem.quantity);
      need.currentAmount = parsed.amount;
      need.shortfall = Math.max(0, need.totalNeeded - parsed.amount);
    }
  }

  const itemsToAdd = Array.from(ingredientNeeds.values())
    .filter(need => need.shortfall > 0);

  const existingShoppingList = await storage.getShoppingList(userId);
  
  for (const item of itemsToAdd) {
    const exists = existingShoppingList.find(
      existing => existing.itemName && 
                  existing.itemName.toLowerCase().trim() === item.name && 
                  !existing.isPurchased
    );
    
    if (!exists) {
      await storage.createShoppingListItem({
        userId,
        itemName: item.name.charAt(0).toUpperCase() + item.name.slice(1),
        quantity: `${item.shortfall.toFixed(1)} ${item.unit}`,
        isPurchased: false
      });
    } else {
      const parsed = parseQuantity(exists.quantity || "0");
      const newAmount = Math.max(parsed.amount, item.shortfall);
      
      await storage.updateShoppingListItem(exists.id, {
        quantity: `${newAmount.toFixed(1)} ${item.unit}`
      });
    }
  }
}

export async function addLowStockItems(userId: string, storage: IStorage): Promise<void> {
  const inventory = await storage.getInventoryItems(userId);
  const lowStockThreshold = 2;
  
  const lowStockItems = inventory.filter(item => {
    if (!item.quantity) return false;
    const parsed = parseQuantity(item.quantity);
    return parsed.amount <= lowStockThreshold && parsed.amount > 0;
  });

  const existingShoppingList = await storage.getShoppingList(userId);
  
  for (const item of lowStockItems) {
    const exists = existingShoppingList.find(
      existing => existing.itemName && 
                  existing.itemName.toLowerCase().trim() === item.name.toLowerCase().trim() && 
                  !existing.isPurchased
    );
    
    if (!exists && item.quantity) {
      const parsed = parseQuantity(item.quantity);
      const neededAmount = Math.max(5 - parsed.amount, 1);
      
      await storage.createShoppingListItem({
        userId,
        itemName: item.name,
        quantity: `${neededAmount.toFixed(1)} ${parsed.unit}`,
        isPurchased: false
      });
    }
  }
}
