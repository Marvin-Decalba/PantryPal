import { useQuery } from "@tanstack/react-query";
import { Flame, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AchievementBadge } from "@/components/AchievementBadge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Achievement, WasteLog } from "@shared/schema";
import { Award, Star, TrendingUp, Target, Zap, Trophy, Package, Leaf, Calendar, Gift, Camera, Heart, CheckCircle, BarChart2, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const achievementIcons: Record<string, any> = {
  first_waste: Award,
  zero_waste_day: Star,
  zero_waste_week: Trophy,
  waste_warrior: TrendingUp,
  first_meal: Package,
  meal_master: Leaf,
  first_week_streak: Flame,
  month_streak: Calendar,
  year_streak: Trophy,
  organized_kitchen: CheckCircle,
  inventory_pro: BarChart2,
  full_fridge: Package,
  receipt_scanner: Camera,
  meal_planner: Calendar,
  variety_seeker: Heart,
};

const achievementInfo: Record<string, { title: string; description: string }> = {
  first_waste: { title: "First Step", description: "Logged first waste item" },
  zero_waste_day: { title: "Zero Waste Day", description: "No waste for a day" },
  zero_waste_week: { title: "Zero Waste Week", description: "No waste for 7 days" },
  waste_warrior: { title: "Waste Warrior", description: "Reduced waste by 50%" },
  first_meal: { title: "First Meal", description: "Completed first meal" },
  meal_master: { title: "Meal Master", description: "Completed 50 meals" },
  first_week_streak: { title: "Week Streak", description: "7 day streak" },
  month_streak: { title: "Month Streak", description: "30 day streak" },
  year_streak: { title: "Year Streak", description: "365 day streak" },
  organized_kitchen: { title: "Organized Kitchen", description: "20+ inventory items" },
  inventory_pro: { title: "Inventory Pro", description: "50+ inventory items" },
  full_fridge: { title: "Full Fridge", description: "30+ items in fridge" },
  receipt_scanner: { title: "Scanner", description: "Used receipt scanner" },
  meal_planner: { title: "Meal Planner", description: "Generated meal plan" },
  variety_seeker: { title: "Variety Seeker", description: "10+ different meal types" },
};

export default function Tracker() {
  const { data: achievements = [] } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements"],
  });

  const { data: wasteEntries = [] } = useQuery<WasteLog[]>({
    queryKey: ["/api/waste"],
  });

  const { data: streakData } = useQuery<{ currentStreak: number; longestStreak: number }>({
    queryKey: ["/api/achievements/streak"],
  });

  const currentStreak = streakData?.currentStreak || 0;
  const recentWaste = wasteEntries.slice(0, 5);
  const totalWasteThisWeek = wasteEntries.filter(w => {
    const daysDiff = Math.floor((Date.now() - new Date(w.loggedAt).getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff <= 7;
  }).length;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-xl font-bold" data-testid="text-tracker-title">Waste Tracker</h1>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <Card className="p-6 bg-gradient-to-br from-primary/10 to-green-600/10 border-primary/20">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wide mb-1">Current Streak</p>
              <div className="flex items-center gap-2">
                <Flame className="h-8 w-8 text-orange-500" />
                <span className="text-4xl font-bold" data-testid="text-current-streak">{currentStreak}</span>
                <span className="text-lg text-muted-foreground">days</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">This Week</p>
              <p className="text-2xl font-bold">{totalWasteThisWeek} items</p>
            </div>
          </div>
        </Card>

        <div>
          <h2 className="text-lg font-semibold mb-4">Achievements</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.keys(achievementInfo).map((achievementId) => {
              const isUnlocked = achievements.some(a => a.type === achievementId);
              const info = achievementInfo[achievementId];
              const Icon = achievementIcons[achievementId] || Award;
              
              return (
                <AchievementBadge
                  key={achievementId}
                  icon={Icon}
                  title={info.title}
                  description={info.description}
                  isUnlocked={isUnlocked}
                />
              );
            })}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">Recent Waste</h2>
          {recentWaste.length === 0 ? (
            <Card className="p-6 text-center text-muted-foreground">
              <p>No waste entries yet</p>
              <p className="text-sm mt-2">Start tracking to see your progress</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {recentWaste.map((entry) => (
                <Card key={entry.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{entry.itemName}</p>
                      <p className="text-sm text-muted-foreground">{entry.reason || entry.category}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(entry.loggedAt), { addSuffix: true })}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Button
        size="icon"
        className="fixed bottom-20 right-4 md:bottom-4 h-14 w-14 rounded-full shadow-lg z-40"
        onClick={() => {}}
        data-testid="button-add-waste-fab"
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
