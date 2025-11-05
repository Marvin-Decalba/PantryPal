import { useState } from "react";
import { Flame, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AchievementBadge } from "@/components/AchievementBadge";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Award, Star, TrendingUp, Target, Zap, Trophy } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const wasteData = [
  { day: "Mon", items: 2 },
  { day: "Tue", items: 1 },
  { day: "Wed", items: 0 },
  { day: "Thu", items: 0 },
  { day: "Fri", items: 3 },
  { day: "Sat", items: 1 },
  { day: "Sun", items: 0 },
];

export default function Tracker() {
  const [period, setPeriod] = useState<"week" | "month">("week");

  const achievements = [
    { icon: Award, title: "First Week", description: "No waste for 7 days", isUnlocked: true },
    { icon: Star, title: "30 Day Streak", description: "One month strong", isUnlocked: false },
    { icon: TrendingUp, title: "Eco Warrior", description: "50% reduction", isUnlocked: true },
    { icon: Target, title: "Zero Waste", description: "Perfect week", isUnlocked: false },
    { icon: Zap, title: "Quick Start", description: "First item tracked", isUnlocked: true },
    { icon: Trophy, title: "Champion", description: "100 days streak", isUnlocked: false },
  ];

  const recentWaste = [
    { id: "1", item: "Lettuce", reason: "Wilted", date: "2 days ago" },
    { id: "2", item: "Tomatoes", reason: "Moldy", date: "5 days ago" },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-xl font-bold">Waste Tracker</h1>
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
                <span className="text-4xl font-bold">12</span>
                <span className="text-lg text-muted-foreground">days</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">This Week</p>
              <p className="text-2xl font-bold">7 items</p>
              <p className="text-xs text-green-600 dark:text-green-500">↓ 30% from last week</p>
            </div>
          </div>
        </Card>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Waste Trend</h2>
            <div className="flex gap-2">
              <Badge
                variant={period === "week" ? "default" : "secondary"}
                className="cursor-pointer hover-elevate"
                onClick={() => setPeriod("week")}
                data-testid="filter-week"
              >
                Week
              </Badge>
              <Badge
                variant={period === "month" ? "default" : "secondary"}
                className="cursor-pointer hover-elevate"
                onClick={() => setPeriod("month")}
                data-testid="filter-month"
              >
                Month
              </Badge>
            </div>
          </div>
          <Card className="p-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={wasteData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="items" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">Achievements</h2>
          <div className="grid grid-cols-3 gap-3">
            {achievements.map((achievement, index) => (
              <AchievementBadge key={index} {...achievement} />
            ))}
          </div>
        </div>

        {recentWaste.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Recent Waste</h2>
            <div className="space-y-2">
              {recentWaste.map((waste) => (
                <Card key={waste.id} className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{waste.item}</p>
                      <p className="text-xs text-muted-foreground">{waste.reason}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">{waste.date}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      <Button
        size="icon"
        className="fixed bottom-20 right-4 md:bottom-4 h-14 w-14 rounded-full shadow-lg z-40"
        onClick={() => console.log("Add waste item")}
        data-testid="button-add-waste-fab"
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
