"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { siteConfig } from "@/lib/config";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  Phone,
  ChevronLeft,
  Bell,
  Zap,
  Inbox,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const navItems = [
  {
    group: "Übersicht",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    group: "Kontakte",
    items: [
      { label: "Anfragen", href: "/dashboard/anfragen", icon: Inbox, badge: "new" },
      { label: "Alle Kontakte", href: "/dashboard/kontakte", icon: Users },
      { label: "WhatsApp", href: "/dashboard/whatsapp", icon: MessageSquare },
    ],
  },
  {
    group: "Analyse",
    items: [
      { label: "Statistiken", href: "/dashboard/stats", icon: BarChart3 },
    ],
  },
  {
    group: "System",
    items: [
      { label: "Einstellungen", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

interface SidebarProps {
  newLeadsCount?: number;
}

export function DashboardSidebar({ newLeadsCount = 0 }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col h-screen sticky top-0 bg-card border-r border-border transition-all duration-300 z-30",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Logo */}
      <div className={cn("flex items-center h-16 px-4 border-b border-border flex-shrink-0", collapsed && "justify-center px-2")}>
        {collapsed ? (
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">{siteConfig.companyName.charAt(0)}</span>
          </div>
        ) : (
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-primary-foreground font-bold text-sm">{siteConfig.companyName.charAt(0)}</span>
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm text-foreground truncate leading-none">{siteConfig.companyName}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Dashboard</p>
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-4">
        {navItems.map((group) => (
          <div key={group.group}>
            {!collapsed && (
              <p className="px-3 mb-1 text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                {group.group}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                const showBadge = item.badge === "new" && newLeadsCount > 0;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted",
                      collapsed && "justify-center px-2"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className={cn("w-4 h-4 flex-shrink-0", isActive && "text-primary-foreground")} />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {showBadge && (
                          <span className="w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center flex-shrink-0">
                            {newLeadsCount > 9 ? "9+" : newLeadsCount}
                          </span>
                        )}
                        {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-60 flex-shrink-0" />}
                      </>
                    )}
                    {/* Tooltip for collapsed */}
                    {collapsed && showBadge && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-card" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className={cn("border-t border-border p-3 flex-shrink-0", collapsed && "flex justify-center")}>
        {collapsed ? (
          <button
            onClick={() => setCollapsed(false)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label="Sidebar ausklappen"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <div className="space-y-1">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground hover:text-foreground gap-3 h-9"
              asChild
            >
              <Link href="/">
                <Zap className="w-4 h-4" />
                Zur Website
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground hover:text-destructive gap-3 h-9"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" />
              Abmelden
            </Button>
            <button
              onClick={() => setCollapsed(true)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors mt-2"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Einklappen
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

// Mobile bottom nav
export function MobileBottomNav({ newLeadsCount = 0 }: { newLeadsCount?: number }) {
  const pathname = usePathname();

  const mobileItems = [
    { label: "Übersicht", href: "/dashboard", icon: LayoutDashboard },
    { label: "Anfragen", href: "/dashboard/anfragen", icon: Inbox, badge: newLeadsCount },
    { label: "Kontakte", href: "/dashboard/kontakte", icon: Users },
    { label: "Chat", href: "/dashboard/whatsapp", icon: MessageSquare },
    { label: "Mehr", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-card border-t border-border">
      <div className="grid grid-cols-5 h-16">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 transition-colors relative",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
              {isActive && (
                <span className="absolute top-0 inset-x-2 h-0.5 bg-primary rounded-b-full" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
