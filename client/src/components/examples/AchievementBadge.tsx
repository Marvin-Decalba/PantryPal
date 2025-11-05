import { AchievementBadge } from "../AchievementBadge";
import { Award, Star, TrendingUp } from "lucide-react";

export default function AchievementBadgeExample() {
  return (
    <div className="grid grid-cols-3 gap-4 p-4 max-w-2xl">
      <AchievementBadge
        icon={Award}
        title="First Week"
        description="No waste for 7 days"
        isUnlocked={true}
      />
      <AchievementBadge
        icon={Star}
        title="30 Day Streak"
        description="One month strong"
        isUnlocked={false}
      />
      <AchievementBadge
        icon={TrendingUp}
        title="Eco Warrior"
        description="50% reduction"
        isUnlocked={true}
      />
    </div>
  );
}
