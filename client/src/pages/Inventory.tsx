import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InventoryItem } from "@/components/InventoryItem";
import { EmptyState } from "@/components/EmptyState";
import emptyImage from "@assets/generated_images/Empty_state_refrigerator_illustration_5c32132a.png";

type Category = "all" | "fridge" | "freezer" | "pantry";

export default function Inventory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category>("all");

  const inventoryItems = [
    { id: "1", name: "Fresh Tomatoes", quantity: "4 pieces", category: "fridge" as const, expiryDate: "Jan 15", expiryStatus: "good" as const },
    { id: "2", name: "Milk", quantity: "1 liter", category: "fridge" as const, expiryDate: "Jan 10", expiryStatus: "warning" as const },
    { id: "3", name: "Bread", quantity: "1 loaf", category: "pantry" as const, expiryDate: "Jan 12", expiryStatus: "good" as const },
    { id: "4", name: "Frozen Berries", quantity: "500g", category: "freezer" as const, expiryDate: "Mar 1", expiryStatus: "good" as const },
    { id: "5", name: "Greek Yogurt", quantity: "500g", category: "fridge" as const, expiryDate: "Jan 9", expiryStatus: "warning" as const },
    { id: "6", name: "Fresh Spinach", quantity: "1 bunch", category: "fridge" as const, expiryDate: "Jan 8", expiryStatus: "expired" as const },
  ];

  const filteredItems = inventoryItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-xl font-bold">Inventory</h1>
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

        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
          {(["all", "fridge", "freezer", "pantry"] as Category[]).map((category) => (
            <Badge
              key={category}
              variant={selectedCategory === category ? "default" : "secondary"}
              className="cursor-pointer uppercase tracking-wide hover-elevate"
              onClick={() => setSelectedCategory(category)}
              data-testid={`filter-${category}`}
            >
              {category}
            </Badge>
          ))}
        </div>

        {filteredItems.length === 0 ? (
          <EmptyState
            image={emptyImage}
            title={searchQuery ? "No items found" : "Your inventory is empty"}
            description={searchQuery ? "Try a different search term" : "Start by adding items to your inventory or scan a receipt to get started."}
            actionLabel={searchQuery ? undefined : "Add First Item"}
            onAction={() => console.log("Add item")}
          />
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <InventoryItem
                key={item.id}
                {...item}
                onClick={() => console.log("Item clicked:", item.name)}
                onOptionsClick={() => console.log("Options clicked:", item.name)}
              />
            ))}
          </div>
        )}
      </div>

      <Button
        size="icon"
        className="fixed bottom-20 right-4 md:bottom-4 h-14 w-14 rounded-full shadow-lg z-40"
        onClick={() => console.log("Add item")}
        data-testid="button-add-item-fab"
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
