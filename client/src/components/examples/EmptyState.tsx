import { EmptyState } from "../EmptyState";
import emptyImage from "@assets/generated_images/Empty_state_refrigerator_illustration_5c32132a.png";

export default function EmptyStateExample() {
  return (
    <div className="p-4">
      <EmptyState
        image={emptyImage}
        title="Your inventory is empty"
        description="Start by adding items to your inventory or scan a receipt to get started."
        actionLabel="Add First Item"
        onAction={() => console.log("Add item clicked")}
      />
    </div>
  );
}
