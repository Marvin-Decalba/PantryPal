import { ThemeProvider } from "@/components/ThemeProvider";
import Inventory from "../Inventory";

export default function InventoryExample() {
  return (
    <ThemeProvider>
      <Inventory />
    </ThemeProvider>
  );
}
