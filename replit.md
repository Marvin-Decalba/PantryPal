# EcoMeal AI - Smart Kitchen Management App

## Overview
EcoMeal AI is a mobile-first Progressive Web App for smart kitchen management featuring AI-powered meal planning with OpenAI GPT-4, receipt OCR scanning with OpenAI Vision, inventory tracking with expiry alerts, waste analytics, gamification with streaks/badges, and multi-provider authentication via Replit Auth.

## Current Implementation Status

### Completed Backend Features

#### 1. Authentication
- **Integration**: Replit Auth (Google, GitHub, Apple, email)
- **Location**: `server/replitAuth.ts`
- **Session**: Express sessions with memory store

#### 2. Inventory Management
- **Endpoints**:
  - `GET /api/inventory` - Get all inventory items for user
  - `POST /api/inventory` - Add new inventory item
  - `PATCH /api/inventory/:id` - Update inventory item
  - `DELETE /api/inventory/:id` - Delete inventory item
- **Features**: Track items by location (fridge/freezer/pantry), expiry dates, quantities

#### 3. Receipt Scanning
- **Endpoint**: `POST /api/scan-receipt` (multipart/form-data)
- **Integration**: OpenAI Vision API
- **Location**: `server/receiptScanner.ts`
- **Features**: 
  - Upload receipt image
  - AI extraction of items with quantities
  - Automatic inventory creation
  - Sets `hasUsedReceiptScanner` flag for achievements

#### 4. AI Meal Planning
- **Endpoints**:
  - `POST /api/meal-plans/generate` - Generate weekly meal plan
  - `GET /api/meal-plans` - Get meal plans with date filtering
  - `PATCH /api/meal-plans/:id/complete` - Mark meal as completed
  - `PATCH /api/meal-plans/:id/uncomplete` - Unmark meal as completed
  - `GET /api/meal-plans/calories` - Get daily calorie intake
- **Integration**: OpenAI GPT-4
- **Location**: `server/mealPlanner.ts`
- **Features**:
  - Personalized meal plans based on user preferences, allergies, calorie goals
  - Uses current inventory to suggest recipes
  - Stores complete meal details (ingredients with amounts, instructions, prep/cook times)
  - Automatic inventory updates when meals completed
  - Daily calorie tracking

#### 5. Waste Tracking
- **Endpoints**:
  - `GET /api/waste` - Get all waste entries for user
  - `POST /api/waste` - Log wasted item
  - `GET /api/waste/stats` - Get waste statistics with date filtering
- **Features**: Track discarded items with category and estimated value

#### 6. Gamification
- **Endpoints**:
  - `GET /api/achievements` - Get all achievements with unlock status
  - `POST /api/achievements/check` - Check and unlock achievements
  - `GET /api/achievements/streak` - Get current and longest streak
- **Location**: `server/achievements.ts`
- **Features**:
  - 15+ achievements across 4 categories (waste, meals, streak, inventory)
  - Achievement types: first_waste, zero_waste_day, zero_waste_week, waste_warrior, first_meal, meal_master, first_week_streak, month_streak, year_streak, organized_kitchen, inventory_pro, full_fridge, receipt_scanner, meal_planner, variety_seeker
  - Streak tracking (current and longest)
  - Receipt scanner usage tracking

#### 7. User Preferences
- **Endpoints**:
  - `GET /api/user` - Get user profile and preferences
  - `PATCH /api/user` - Update user preferences
- **Features**: Dietary preferences, allergies, calorie goals, profile customization

#### 8. Shopping List
- **Endpoints**:
  - `GET /api/shopping-list` - Get all shopping list items
  - `POST /api/shopping-list` - Add shopping list item
  - `PATCH /api/shopping-list/:id` - Update shopping list item
  - `DELETE /api/shopping-list/:id` - Delete shopping list item
  - `POST /api/shopping-list/generate` - Smart generation based on meal plans and low inventory
- **Location**: `server/shoppingListGenerator.ts`
- **Features**:
  - Intelligent generation based on upcoming meal plans (7 days)
  - Compares required ingredients with current inventory
  - Adds low-stock items automatically
  - String quantity parsing ("2 cups", "500g", etc.)

## Database Schema

### Users
- id (varchar, UUID)
- name, email, profileImage
- dietaryPreferences (text array)
- allergies (text array)
- calorieGoal (integer, default 2000)
- hasUsedReceiptScanner (boolean, for achievements)
- currentStreak, longestStreak (integers)

### Inventory Items
- id (varchar, UUID)
- userId, name, quantity, category (fridge/freezer/pantry)
- expiryDate, unit
- addedAt

### Meal Plans
- id (varchar, UUID)
- userId, recipeId (optional)
- date, mealType (breakfast/lunch/dinner/snack)
- title, description
- ingredients (jsonb array: [{item, amount}])
- instructions (text array)
- prepTime, cookTime, calories
- usedInventoryItems (text array)
- isCompleted, completedAt

### Waste Entries
- id (varchar, UUID)
- userId, itemName, quantity
- category (expired/spoiled/excess/other)
- estimatedValue, reason, wasteDDate

### Achievements
- id (varchar, UUID)
- userId, achievementId
- unlockedAt

### Shopping List
- id (varchar, UUID)
- userId, itemName, quantity
- isPurchased, addedAt

## Frontend Pages (Mock Data - Needs Connection)

1. **Landing** (`/`) - Landing page for unauthenticated users
2. **Home** (`/home`) - Dashboard with stats, today's meals, expiring items
3. **Inventory** (`/inventory`) - Inventory management with search/filtering
4. **Planner** (`/planner`) - Weekly meal planner with AI generation
5. **Tracker** (`/tracker`) - Waste tracking with charts and achievements
6. **Profile** (`/profile`) - User profile, settings, preferences

## Storage Pattern
- All insert schemas omit userId
- Server injects userId post-validation to prevent client override
- Quantity handling uses parseFloat for decimal support
- Batch reads to avoid race conditions
- Math.max(0, ...) prevents negative quantities

## Next Steps
1. Connect frontend pages to backend APIs
2. Replace all mock data with real API calls
3. Implement real-time updates
4. Add loading/error states
5. E2E testing of user flows

## Development
- Run `npm run dev` to start application
- Server runs on port 5000 (Express + Vite)
- Database migrations: `npm run db:push`
- Storage interface in `server/storage.ts` (MemStorage for dev, DbStorage for production)
