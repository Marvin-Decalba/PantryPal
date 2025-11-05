import { InventoryItem } from "../InventoryItem";

export default function InventoryItemExample() {
  return (
    <div className="p-4 max-w-md space-y-3">
      <InventoryItem
        id="1"
        name="Fresh Tomatoes"
        quantity="4 pieces"
        category="fridge"
        expiryDate="Jan 15"
        expiryStatus="good"
        onClick={() => console.log("Item clicked")}
        onOptionsClick={() => console.log("Options clicked")}
      />
      <InventoryItem
        id="2"
        name="Milk"
        quantity="1 liter"
        category="fridge"
        expiryDate="Jan 10"
        expiryStatus="warning"
        onClick={() => console.log("Item clicked")}
      />
    </div>
  );
}
