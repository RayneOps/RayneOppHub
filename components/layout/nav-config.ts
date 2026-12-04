import {
  Archive,
  Bell,
  Briefcase,
  CalendarDays,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Package,
  Settings,
  User,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { name: string; href: string; icon: LucideIcon };
export type NavGroup = { label: string; items: NavItem[] };

export const navGroups: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { name: "Dashboard", href: "/", icon: LayoutDashboard },
      { name: "My Opportunities", href: "/opportunities", icon: Briefcase },
      { name: "Personal", href: "/usman", icon: User },
      { name: "Products & Ventures", href: "/products", icon: Package },
    ],
  },
  {
    label: "Pipeline",
    items: [
      { name: "Applications", href: "/applications", icon: FolderKanban },
      { name: "Materials", href: "/materials", icon: FileText },
      { name: "Calendar", href: "/calendar", icon: CalendarDays },
    ],
  },
  {
    label: "Inbox",
    items: [
      { name: "Notifications", href: "/notifications", icon: Bell },
      { name: "Archived", href: "/archived", icon: Archive },
    ],
  },
];

export const settingsItem: NavItem = { name: "Settings", href: "/settings", icon: Settings };

export const createActions = [
  { name: "New opportunity", href: "/opportunities/new", hint: "Capture something worth tracking" },
  { name: "New product or venture", href: "/products/new", hint: "Add a product to attach opportunities to" },
  { name: "Add reminder", href: "/calendar#add-reminder", hint: "Schedule a follow-up or task" },
] as const;

export const sectionNames: Record<string, string> = {
  "/": "Dashboard",
  "/opportunities": "My Opportunities",
  "/usman": "Personal",
  "/products": "Products & Ventures",
  "/applications": "Applications",
  "/materials": "Materials",
  "/calendar": "Calendar",
  "/notifications": "Notifications",
  "/archived": "Archived",
  "/settings": "Settings",
  "/search": "Search",
};

export function isRouteActive(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export function sectionFor(pathname: string) {
  const root = Object.keys(sectionNames)
    .filter((key) => key !== "/" && isRouteActive(pathname, key))
    .sort((a, b) => b.length - a.length)[0];
  return sectionNames[root ?? pathname] ?? "Workspace";
}
