import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: string;
  variant?: "default" | "success" | "warning" | "danger";
}

const variantColors = {
  default: "text-muted-foreground",
  success: "text-green-600 dark:text-green-500",
  warning: "text-orange-600 dark:text-orange-500",
  danger: "text-destructive",
};

export function StatCard({ icon: Icon, label, value, trend, variant = "default" }: StatCardProps) {
  return (
    <Card className="p-4" data-testid={`stat-${label.toLowerCase().replace(/\s/g, '-')}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          {trend && <p className="text-xs text-muted-foreground mt-1">{trend}</p>}
        </div>
        <div className={`${variantColors[variant]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
