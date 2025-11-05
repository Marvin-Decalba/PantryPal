import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: LucideIcon;
  image?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  image,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8" data-testid="empty-state">
      <div className="mb-4">
        {image ? (
          <img src={image} alt={title} className="w-48 h-48 object-contain opacity-80" />
        ) : Icon ? (
          <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center">
            <Icon className="h-12 w-12 text-muted-foreground" />
          </div>
        ) : null}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} data-testid="button-empty-action">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
