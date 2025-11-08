import { storage } from "./storage";
import type { User } from "@shared/schema";

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'waste' | 'meals' | 'streak' | 'inventory';
}

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  // Waste reduction achievements
  {
    id: 'waste_warrior_bronze',
    name: 'Waste Warrior (Bronze)',
    description: 'Track your first waste item',
    icon: 'shield',
    category: 'waste'
  },
  {
    id: 'waste_warrior_silver',
    name: 'Waste Warrior (Silver)',
    description: 'Log 10 waste items to understand your patterns',
    icon: 'shield',
    category: 'waste'
  },
  {
    id: 'waste_warrior_gold',
    name: 'Waste Warrior (Gold)',
    description: 'Log 50 waste items - you\'re committed to reducing waste!',
    icon: 'shield',
    category: 'waste'
  },
  {
    id: 'zero_waste_day',
    name: 'Zero Waste Day',
    description: 'Complete a full day without any food waste',
    icon: 'star',
    category: 'waste'
  },
  {
    id: 'zero_waste_week',
    name: 'Zero Waste Week',
    description: 'Complete 7 consecutive days without food waste',
    icon: 'trophy',
    category: 'waste'
  },
  
  // Meal completion achievements
  {
    id: 'meal_master_bronze',
    name: 'Meal Master (Bronze)',
    description: 'Complete your first meal plan',
    icon: 'utensils',
    category: 'meals'
  },
  {
    id: 'meal_master_silver',
    name: 'Meal Master (Silver)',
    description: 'Complete 25 planned meals',
    icon: 'utensils',
    category: 'meals'
  },
  {
    id: 'meal_master_gold',
    name: 'Meal Master (Gold)',
    description: 'Complete 100 planned meals - you\'re a planning pro!',
    icon: 'utensils',
    category: 'meals'
  },
  {
    id: 'weekly_planner',
    name: 'Weekly Planner',
    description: 'Generate and complete a full week meal plan',
    icon: 'calendar',
    category: 'meals'
  },
  
  // Streak achievements
  {
    id: 'streak_3',
    name: '3-Day Streak',
    description: 'Use the app for 3 consecutive days',
    icon: 'flame',
    category: 'streak'
  },
  {
    id: 'streak_7',
    name: '7-Day Streak',
    description: 'Use the app for 7 consecutive days',
    icon: 'flame',
    category: 'streak'
  },
  {
    id: 'streak_30',
    name: '30-Day Streak',
    description: 'Use the app for 30 consecutive days - incredible consistency!',
    icon: 'flame',
    category: 'streak'
  },
  
  // Inventory achievements
  {
    id: 'inventory_starter',
    name: 'Inventory Starter',
    description: 'Add your first inventory item',
    icon: 'package',
    category: 'inventory'
  },
  {
    id: 'organized_kitchen',
    name: 'Organized Kitchen',
    description: 'Maintain 20+ items in your inventory',
    icon: 'package',
    category: 'inventory'
  },
  {
    id: 'receipt_scanner',
    name: 'Receipt Scanner',
    description: 'Scan your first receipt with AI',
    icon: 'scan',
    category: 'inventory'
  },
];

export async function checkAndUnlockAchievements(userId: string): Promise<string[]> {
  const newlyUnlocked: string[] = [];
  const existingAchievements = await storage.getUserAchievements(userId);
  const unlockedIds = new Set(existingAchievements.map(a => a.type));

  // Get user data for achievement checks
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const now = new Date();
  const wasteLog = await storage.getWasteLog(userId, ninetyDaysAgo, now);
  const inventoryItems = await storage.getInventoryItems(userId);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const mealPlans = await storage.getMealPlans(userId, ninetyDaysAgo, now);
  const completedMeals = mealPlans.filter(m => m.isCompleted);
  const streakData = await calculateStreak(userId);

  // Check waste achievements
  if (!unlockedIds.has('waste_warrior_bronze') && wasteLog.length >= 1) {
    await storage.createAchievement({ userId, type: 'waste_warrior_bronze' });
    newlyUnlocked.push('waste_warrior_bronze');
  }
  if (!unlockedIds.has('waste_warrior_silver') && wasteLog.length >= 10) {
    await storage.createAchievement({ userId, type: 'waste_warrior_silver' });
    newlyUnlocked.push('waste_warrior_silver');
  }
  if (!unlockedIds.has('waste_warrior_gold') && wasteLog.length >= 50) {
    await storage.createAchievement({ userId, type: 'waste_warrior_gold' });
    newlyUnlocked.push('waste_warrior_gold');
  }

  // Check zero waste achievements
  const zeroWasteDays = checkZeroWasteDays(wasteLog);
  if (!unlockedIds.has('zero_waste_day') && zeroWasteDays >= 1) {
    await storage.createAchievement({ userId, type: 'zero_waste_day' });
    newlyUnlocked.push('zero_waste_day');
  }
  if (!unlockedIds.has('zero_waste_week') && zeroWasteDays >= 7) {
    await storage.createAchievement({ userId, type: 'zero_waste_week' });
    newlyUnlocked.push('zero_waste_week');
  }

  // Check meal achievements
  if (!unlockedIds.has('meal_master_bronze') && completedMeals.length >= 1) {
    await storage.createAchievement({ userId, type: 'meal_master_bronze' });
    newlyUnlocked.push('meal_master_bronze');
  }
  if (!unlockedIds.has('meal_master_silver') && completedMeals.length >= 25) {
    await storage.createAchievement({ userId, type: 'meal_master_silver' });
    newlyUnlocked.push('meal_master_silver');
  }
  if (!unlockedIds.has('meal_master_gold') && completedMeals.length >= 100) {
    await storage.createAchievement({ userId, type: 'meal_master_gold' });
    newlyUnlocked.push('meal_master_gold');
  }

  // Check weekly planner achievement
  const hasCompletedWeeklyPlan = checkWeeklyPlanCompletion(mealPlans);
  if (!unlockedIds.has('weekly_planner') && hasCompletedWeeklyPlan) {
    await storage.createAchievement({ userId, type: 'weekly_planner' });
    newlyUnlocked.push('weekly_planner');
  }

  // Check streak achievements
  if (!unlockedIds.has('streak_3') && streakData.currentStreak >= 3) {
    await storage.createAchievement({ userId, type: 'streak_3' });
    newlyUnlocked.push('streak_3');
  }
  if (!unlockedIds.has('streak_7') && streakData.currentStreak >= 7) {
    await storage.createAchievement({ userId, type: 'streak_7' });
    newlyUnlocked.push('streak_7');
  }
  if (!unlockedIds.has('streak_30') && streakData.currentStreak >= 30) {
    await storage.createAchievement({ userId, type: 'streak_30' });
    newlyUnlocked.push('streak_30');
  }

  // Check inventory achievements
  if (!unlockedIds.has('inventory_starter') && inventoryItems.length >= 1) {
    await storage.createAchievement({ userId, type: 'inventory_starter' });
    newlyUnlocked.push('inventory_starter');
  }
  if (!unlockedIds.has('organized_kitchen') && inventoryItems.length >= 20) {
    await storage.createAchievement({ userId, type: 'organized_kitchen' });
    newlyUnlocked.push('organized_kitchen');
  }

  // Check receipt scanner achievement
  const user = await storage.getUser(userId);
  if (!unlockedIds.has('receipt_scanner') && user?.hasUsedReceiptScanner) {
    await storage.createAchievement({ userId, type: 'receipt_scanner' });
    newlyUnlocked.push('receipt_scanner');
  }

  return newlyUnlocked;
}

function checkZeroWasteDays(wasteLog: any[]): number {
  // Calculate consecutive days without waste starting from today
  const wasteDates = new Set(
    wasteLog.map(w => w.loggedAt.toISOString().split('T')[0])
  );
  
  let consecutiveDays = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < 30; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toISOString().split('T')[0];
    
    if (wasteDates.has(dateStr)) {
      break;
    }
    consecutiveDays++;
  }
  
  return consecutiveDays;
}

function checkWeeklyPlanCompletion(mealPlans: any[]): boolean {
  // Check if user has completed all meals in any 7-day period
  const completedMeals = mealPlans.filter(m => m.isCompleted);
  
  // Group by week
  const weekGroups = new Map<string, any[]>();
  completedMeals.forEach(meal => {
    const date = new Date(meal.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const weekKey = weekStart.toISOString().split('T')[0];
    
    if (!weekGroups.has(weekKey)) {
      weekGroups.set(weekKey, []);
    }
    weekGroups.get(weekKey)!.push(meal);
  });
  
  // Check if any week has 21 meals (3 meals per day for 7 days)
  for (const [, meals] of Array.from(weekGroups.entries())) {
    if (meals.length >= 21) {
      return true;
    }
  }
  
  return false;
}

export async function calculateStreak(userId: string): Promise<{ currentStreak: number; longestStreak: number }> {
  const now = new Date();
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  
  // Get all user activity - meals completed and waste logged
  const mealPlans = await storage.getMealPlans(userId, ninetyDaysAgo, now);
  const wasteLog = await storage.getWasteLog(userId, ninetyDaysAgo, now);
  const inventoryItems = await storage.getInventoryItems(userId);

  // Create set of dates with activity
  const activityDates = new Set<string>();
  
  mealPlans.filter(m => m.completedAt).forEach(m => {
    const date = m.completedAt!.toISOString().split('T')[0];
    activityDates.add(date);
  });
  
  wasteLog.forEach(w => {
    const date = w.loggedAt.toISOString().split('T')[0];
    activityDates.add(date);
  });

  // Calculate current streak (going backwards from today)
  let currentStreak = 0;
  let checkDate = new Date(now);
  checkDate.setHours(0, 0, 0, 0);
  
  while (true) {
    const dateStr = checkDate.toISOString().split('T')[0];
    if (activityDates.has(dateStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Calculate longest streak
  const sortedDates = Array.from(activityDates).sort();
  let longestStreak = 0;
  let tempStreak = 0;
  let prevDate: Date | null = null;

  for (const dateStr of sortedDates) {
    const currDate = new Date(dateStr);
    
    if (prevDate === null) {
      tempStreak = 1;
    } else {
      const daysDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000));
      if (daysDiff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    
    prevDate = currDate;
  }
  
  longestStreak = Math.max(longestStreak, tempStreak);

  return { currentStreak, longestStreak };
}
