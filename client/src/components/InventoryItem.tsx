import { MoreVertical } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type ExpiryStatus = "good" | "warning" | "expired";

interface InventoryItemProps {
  id: string;
  name: string;
  quantity: string;
  category: "fridge" | "freezer" | "pantry";
  expiryDate: string;
  expiryStatus: ExpiryStatus;
  onClick?: () => void;
  onOptionsClick?: () => void;
}

const statusColors: Record<ExpiryStatus, string> = {
  good: "bg-green-500",
  warning: "bg-orange-500",
  expired: "bg-destructive",
};

const statusLabels: Record<ExpiryStatus, string> = {
  good: "Fresh",
  warning: "Soon",
  expired: "Expired",
};

export function InventoryItem({
  name,
  quantity,
  category,
  expiryDate,
  expiryStatus,
  onClick,
  onOptionsClick,
}: InventoryItemProps) {
  return (
    <Card
      className="p-3 hover-elevate cursor-pointer"
      onClick={onClick}
      data-testid={`item-inventory-${name.toLowerCase().replace(/\s/g, '-')}`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-1 h-12 rounded-full ${statusColors[expiryStatus]}`} />
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm truncate">{name}</h3>
          <p className="text-xs text-muted-foreground">{quantity}</p>
          <p className="text-xs text-muted-foreground mt-1">
            <span className="uppercase tracking-wide">{category}</span> • Expires {expiryDate}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={expiryStatus === "expired" ? "destructive" : "secondary"} className="text-xs">
            {statusLabels[expiryStatus]}
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              onOptionsClick?.();
            }}
            data-testid={`button-options-${name.toLowerCase().replace(/\s/g, '-')}`}
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
