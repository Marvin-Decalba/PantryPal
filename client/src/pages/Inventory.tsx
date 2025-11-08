import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InventoryItem } from "@/components/InventoryItem";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import type { InventoryItem as InventoryItemType } from "@shared/schema";
import { format } from "date-fns";
import emptyImage from "@assets/generated_images/Empty_state_refrigerator_illustration_5c32132a.png";

type Category = "all" | "fridge" | "freezer" | "pantry";

function getExpiryStatus(expiryDate: Date): "good" | "warning" | "expired" {
  const now = new Date();
  const daysDiff = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysDiff < 0) return "expired";
  if (daysDiff <= 3) return "warning";
  return "good";
}

export default function Inventory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category>("all");

  const { data: inventory = [], isLoading } = useQuery<InventoryItemType[]>({
    queryKey: ["/api/inventory"],
  });

  const filteredItems = inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories: { value: Category; label: string; count: number }[] = [
    { value: "all", label: "All Items", count: inventory.length },
    { value: "fridge", label: "Fridge", count: inventory.filter(i => i.category === "fridge").length },
    { value: "freezer", label: "Freezer", count: inventory.filter(i => i.category === "freezer").length },
    { value: "pantry", label: "Pantry", count: inventory.filter(i => i.category === "pantry").length },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-xl font-bold" data-testid="text-inventory-title">Inventory</h1>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <Badge
              key={cat.value}
              variant={selectedCategory === cat.value ? "default" : "outline"}
              className="cursor-pointer no-default-active-elevate whitespace-nowrap"
              onClick={() => setSelectedCategory(cat.value)}
              data-testid={`filter-category-${cat.value}`}
            >
              {cat.label} ({cat.count})
            </Badge>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map(i => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <EmptyState
            image={emptyImage}
            title={searchQuery || selectedCategory !== "all" ? "No items found" : "Your inventory is empty"}
            description={searchQuery || selectedCategory !== "all" ? "Try adjusting your search or filters" : "Start by scanning a receipt or adding items manually"}
            actionLabel={searchQuery || selectedCategory !== "all" ? undefined : "Add First Item"}
            onAction={() => {}}
          />
        ) : (
          <div className="space-y-2">
            {filteredItems.map((item) => (
              <InventoryItem
                key={item.id}
                id={item.id}
                name={item.name}
                quantity={item.quantity || ""}
                category={item.category as "fridge" | "freezer" | "pantry"}
                expiryDate={item.expiryDate ? format(new Date(item.expiryDate), "MMM d") : "No date"}
                expiryStatus={item.expiryDate ? getExpiryStatus(new Date(item.expiryDate)) : "good"}
                onClick={() => {}}
                onOptionsClick={() => {}}
              />
            ))}
          </div>
        )}
      </div>

      <Button
        size="icon"
        className="fixed bottom-20 right-4 md:bottom-4 h-14 w-14 rounded-full shadow-lg z-40"
        onClick={() => {}}
        data-testid="button-add-item-fab"
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
