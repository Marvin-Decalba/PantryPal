import { Link, useLocation } from "wouter";
import { Home, Package, Calendar, TrendingDown, User, LogOut, Leaf } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const menuItems = [
  {
    title: "Home",
    url: "/",
    icon: Home,
    testId: "nav-home",
  },
  {
    title: "Inventory",
    url: "/inventory",
    icon: Package,
    testId: "nav-inventory",
  },
  {
    title: "Meal Planner",
    url: "/planner",
    icon: Calendar,
    testId: "nav-planner",
  },
  {
    title: "Waste Tracker",
    url: "/tracker",
    icon: TrendingDown,
    testId: "nav-tracker",
  },
  {
    title: "Profile",
    url: "/profile",
    icon: User,
    testId: "nav-profile",
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar className="hidden md:flex">
      <SidebarHeader className="border-b border-border p-4">
        <div className="flex items-center gap-2">
          <Leaf className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold text-primary">EcoMeal AI</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={item.testId}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-border p-4">
        <Button variant="ghost" className="w-full justify-start" asChild data-testid="button-logout">
          <a href="/api/logout">
            <LogOut className="mr-2 h-4 w-4" />
            Log Out
          </a>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
