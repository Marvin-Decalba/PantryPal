import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface QuickActionButtonProps {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}

export function QuickActionButton({ icon: Icon, label, onClick }: QuickActionButtonProps) {
  return (
    <Card
      className="p-4 hover-elevate active-elevate-2 cursor-pointer text-center"
      onClick={onClick}
      data-testid={`action-${label.toLowerCase().replace(/\s/g, '-')}`}
    >
      <div className="flex flex-col items-center gap-2">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <span className="text-sm font-medium">{label}</span>
      </div>
    </Card>
  );
}
