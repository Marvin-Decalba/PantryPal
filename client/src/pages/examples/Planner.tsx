import { ThemeProvider } from "@/components/ThemeProvider";
import Planner from "../Planner";

export default function PlannerExample() {
  return (
    <ThemeProvider>
      <Planner />
    </ThemeProvider>
  );
}
