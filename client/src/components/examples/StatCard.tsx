import { StatCard } from "../StatCard";
import { Flame, AlertCircle, TrendingUp } from "lucide-react";

export default function StatCardExample() {
  return (
    <div className="grid grid-cols-2 gap-4 p-4 max-w-2xl">
      <StatCard
        icon={Flame}
        label="Calories Today"
        value="1,420"
        trend="of 2,000 goal"
        variant="default"
      />
      <StatCard
        icon={AlertCircle}
        label="Expiring Soon"
        value="3"
        trend="items"
        variant="warning"
      />
      <StatCard
        icon={TrendingUp}
        label="Waste Streak"
        value="12"
        trend="days"
        variant="success"
      />
    </div>
  );
}
