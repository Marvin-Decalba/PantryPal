import { QuickActionButton } from "../QuickActionButton";
import { Camera, Plus, CalendarPlus, ShoppingCart } from "lucide-react";

export default function QuickActionButtonExample() {
  return (
    <div className="grid grid-cols-2 gap-3 p-4 max-w-md">
      <QuickActionButton
        icon={Camera}
        label="Scan Receipt"
        onClick={() => console.log("Scan receipt")}
      />
      <QuickActionButton
        icon={Plus}
        label="Add Item"
        onClick={() => console.log("Add item")}
      />
      <QuickActionButton
        icon={CalendarPlus}
        label="Plan Meals"
        onClick={() => console.log("Plan meals")}
      />
      <QuickActionButton
        icon={ShoppingCart}
        label="Shopping List"
        onClick={() => console.log("Shopping list")}
      />
    </div>
  );
}
