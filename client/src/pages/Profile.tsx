import { useQuery } from "@tanstack/react-query";
import {
  User,
  Bell,
  Apple,
  Moon,
  HelpCircle,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import type { User as UserType, InventoryItem } from "@shared/schema";

const settingsItems = [
  { icon: User, label: "Dietary Preferences", description: "Manage your diet and allergies" },
  { icon: Bell, label: "Notifications", description: "Expiry alerts and reminders" },
  { icon: Apple, label: "Health Integration", description: "Connect fitness apps" },
  { icon: Moon, label: "Appearance", description: "Theme and display settings" },
  { icon: HelpCircle, label: "Help & Support", description: "FAQs and contact" },
];

export default function Profile() {
  const { data: user } = useQuery<UserType>({
    queryKey: ["/api/auth/user"],
  });

  const { data: inventory = [] } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  const { data: streakData } = useQuery<{ currentStreak: number; longestStreak: number }>({
    queryKey: ["/api/achievements/streak"],
  });

  const fullName = user?.firstName && user?.lastName 
    ? `${user.firstName} ${user.lastName}`
    : user?.firstName || user?.lastName || "User";
  
  const initials = fullName
    ? fullName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-xl font-bold" data-testid="text-profile-title">Profile</h1>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <Card className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-xl font-bold" data-testid="text-user-name">{fullName}</h2>
              <p className="text-sm text-muted-foreground" data-testid="text-user-email">{user?.email || ""}</p>
            </div>
          </div>
          <Separator className="mb-4" />
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold" data-testid="text-total-items">{inventory.length}</p>
              <p className="text-xs text-muted-foreground">Items</p>
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-user-streak">{streakData?.currentStreak || 0}</p>
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{user?.calorieGoal || 2000}</p>
              <p className="text-xs text-muted-foreground">Cal Goal</p>
            </div>
          </div>
        </Card>

        <Card className="divide-y divide-border">
          {settingsItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                className="w-full p-4 flex items-center gap-3 hover-elevate text-left"
                onClick={() => {}}
                data-testid={`button-${item.label.toLowerCase().replace(/\s/g, '-')}`}
              >
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              </button>
            );
          })}
        </Card>

        <button
          className="w-full p-4 flex items-center justify-center gap-2 text-destructive font-medium hover-elevate rounded-lg border border-border"
          onClick={() => window.location.href = "/api/logout"}
          data-testid="button-logout"
        >
          <LogOut className="h-5 w-5" />
          Log Out
        </button>

        <div className="text-center text-xs text-muted-foreground">
          <p>EcoMeal AI v1.0.0</p>
          <p className="mt-1">© 2025 All rights reserved</p>
        </div>
      </div>
    </div>
  );
}
