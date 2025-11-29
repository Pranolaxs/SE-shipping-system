"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Truck,
  Package,
  Users,
  BarChart3,
  Menu,
  ShoppingCart,
  LogOut,
  User,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    roles: ["admin", "staff"],
  },
  {
    name: "Orders",
    href: "/orders",
    icon: ShoppingCart,
    roles: ["admin", "staff", "driver"],
  },
  {
    name: "Shippings",
    href: "/shippings",
    icon: Package,
    roles: ["admin", "staff"],
  },
  {
    name: "Vehicles",
    href: "/vehicles",
    icon: Truck,
    roles: ["admin", "staff"],
  },
  {
    name: "Customers",
    href: "/customers",
    icon: Users,
    roles: ["admin", "staff"],
  },
  {
    name: "Register User",
    href: "/register",
    icon: UserPlus,
    roles: ["admin"],
  },
];

export function Sidebar({ open, onOpenChange }: SidebarProps) {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();
  const isExpanded = open || isHovered;

  // Filter navigation based on user role
  const filteredNavigation = navigation.filter(
    (item) => !item.roles || item.roles.includes(user?.role || "")
  );

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <aside
      className={cn(
        "bg-background transition-all duration-300 ease-in-out flex flex-col shadow-sm group",
        isExpanded ? "w-64" : "w-16"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label="Main navigation"
    >
      <nav className="flex-1 p-3">
        <ul className="space-y-2">
          {filteredNavigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(item.href));

            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center text-sm font-medium rounded-lg transition-colors relative",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-accent-foreground hover:bg-accent"
                  )}
                >
                  <div className="w-11 h-11 flex items-center justify-center shrink-0">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <span
                    className={cn(
                      "whitespace-nowrap transition-opacity duration-300",
                      isExpanded
                        ? "opacity-100"
                        : "opacity-0 w-0 overflow-hidden"
                    )}
                  >
                    {item.name}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-border space-y-2">
        {/* User Info */}
        <div
          className={cn(
            "flex items-center gap-3 p-3 rounded-lg bg-muted",
            !isExpanded && "justify-center"
          )}
        >
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center shrink-0">
            <User className="h-4 w-4 text-primary-foreground" />
          </div>
          {isExpanded && user && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {user.username}
              </p>
              <p className="text-xs text-muted-foreground capitalize">
                {user.role}
              </p>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <Button
          variant="ghost"
          onClick={handleLogout}
          className={cn(
            "w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10",
            !isExpanded && "justify-center px-2"
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {isExpanded && <span className="ml-3">Logout</span>}
        </Button>
      </div>
    </aside>
  );
}
