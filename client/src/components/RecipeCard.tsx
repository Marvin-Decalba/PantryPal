import { Clock, Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface RecipeCardProps {
  id: string;
  image: string;
  title: string;
  prepTime: number;
  calories: number;
  onClick?: () => void;
}

export function RecipeCard({ image, title, prepTime, calories, onClick }: RecipeCardProps) {
  return (
    <Card
      className="overflow-hidden hover-elevate cursor-pointer transition-shadow"
      onClick={onClick}
      data-testid={`card-recipe-${title.toLowerCase().replace(/\s/g, '-')}`}
    >
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-base line-clamp-2 mb-3">{title}</h3>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{prepTime} min</span>
          </div>
          <div className="flex items-center gap-1">
            <Flame className="h-4 w-4" />
            <span>{calories} cal</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
