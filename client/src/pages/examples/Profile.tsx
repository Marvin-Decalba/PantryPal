import { ThemeProvider } from "@/components/ThemeProvider";
import Profile from "../Profile";

export default function ProfileExample() {
  return (
    <ThemeProvider>
      <Profile />
    </ThemeProvider>
  );
}
