import { BarChart3, CalendarDays, ClipboardCheck, FolderKanban, LayoutDashboard, Shield, Sparkles, Users, UsersRound } from "lucide-react";

export const menuItems = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, roles: ["Manager", "Admin"] },
  { label: "Projects", to: "/projects", icon: FolderKanban, roles: ["Manager", "Admin"] },
  { label: "Recommendations", to: "/recommendations", icon: UsersRound, roles: ["Manager", "Admin"] },
  { label: "Assignments", to: "/assignments", icon: ClipboardCheck, roles: ["Manager", "Admin"] },
  { label: "Employees", to: "/employees", icon: Users, roles: ["Manager", "Admin"] },
  { label: "Availability", to: "/availability", icon: CalendarDays, roles: ["Manager", "Admin"] },
  { label: "Workload", to: "/workload", icon: BarChart3, roles: ["Manager", "Admin"] },
  { label: "Skills", to: "/skills", icon: Sparkles, roles: ["Manager", "Admin"] },
  { label: "Users", to: "/users", icon: Shield, roles: ["Admin"] },
];
