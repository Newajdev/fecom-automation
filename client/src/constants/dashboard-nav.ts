import {
  BarChart3,
  Bot,
  CreditCard,
  Share2,
  LayoutDashboard,
  MessagesSquare,
  Package,
  Settings,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";
import type { NavSection } from "@/types/dashboard.types";
import { routes } from "./routes";

export const dashboardNavSections: NavSection[] = [
  {
    items: [{ label: "Overview", href: routes.dashboard, icon: LayoutDashboard }],
  },
  {
    title: "Store",
    items: [
      { label: "Products", href: routes.products, icon: ShoppingBag },
      { label: "Orders", href: routes.orders, icon: Package },
      { label: "Customers", href: routes.customers, icon: Users },
      { label: "Courier", href: routes.courier, icon: Truck },
    ],
  },
  {
    title: "Channels",
    items: [
      { label: "Facebook", href: routes.facebook, icon: Share2 },
      { label: "Messages", href: routes.messages, icon: MessagesSquare },
      { label: "AI Agent", href: routes.aiAgent, icon: Bot },
    ],
  },
  {
    title: "Insights",
    items: [{ label: "Analytics", href: routes.analytics, icon: BarChart3 }],
  },
  {
    title: "Workspace",
    items: [
      { label: "Settings", href: routes.settings, icon: Settings },
      { label: "Subscription", href: routes.subscription, icon: CreditCard },
    ],
  },
];
