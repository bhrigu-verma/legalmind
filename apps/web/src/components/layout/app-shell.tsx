"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  LayoutDashboard,
  Shield,
  BookTemplate,
  CreditCard,
  Settings,
  LogOut,
  Search,
  Bell,
  Scale,
  Brain,
  ChevronLeft,
  ChevronRight,
  Users,
  HelpCircle,
  BookOpen,
  MoreHorizontal,
  X,
  Menu,
  User,
  Building2,
  KeyRound,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// ── Navigation Config ────────────────────────────────────

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navigation: NavSection[] = [
  {
    title: "Overview",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Contracts", href: "/dashboard/contracts", icon: FileText },
    ],
  },
  {
    title: "Intelligence",
    items: [
      { name: "AI Analysis", href: "/dashboard/analysis", icon: Brain },
      { name: "Compliance", href: "/dashboard/compliance", icon: Shield },
      { name: "Templates", href: "/dashboard/templates", icon: BookTemplate },
    ],
  },
  {
    title: "Management",
    items: [
      { name: "Team", href: "/dashboard/team", icon: Users },
      { name: "Billing", href: "/dashboard/billing", icon: CreditCard },
      { name: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

const bottomNav: NavItem[] = [
  { name: "Documentation", href: "/dashboard/docs", icon: BookOpen },
  { name: "Help & Support", href: "/dashboard/docs/support", icon: HelpCircle },
];

// ── Sidebar ──────────────────────────────────────────────

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 flex flex-col bg-white border-r border-slate-200 transition-all duration-300 ease-in-out",
          collapsed ? "w-[68px]" : "w-[260px]"
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            "flex items-center border-b border-slate-100 h-14 flex-shrink-0",
            collapsed ? "justify-center px-2" : "px-4 gap-3"
          )}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-brand flex-shrink-0">
            <Scale className="h-5 w-5 text-white" />
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <h1 className="text-sm font-bold text-slate-900 leading-tight">
                LegalMind
              </h1>
              <p className="text-[10px] font-semibold text-brand-600 uppercase tracking-widest">
                India
              </p>
            </div>
          )}
          <button
            onClick={onToggle}
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors",
              collapsed && "mt-2"
            )}
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-6">
          {navigation.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <p className="px-3 mb-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                  {section.title}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href));
                  const link = (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg text-[13px] font-medium transition-all duration-150",
                        collapsed ? "justify-center p-2.5" : "px-3 py-2",
                        isActive
                          ? "bg-brand-50 text-brand-700 shadow-sm shadow-brand-100"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      )}
                    >
                      <item.icon
                        size={18}
                        className={cn(
                          "flex-shrink-0",
                          isActive ? "text-brand-600" : "text-slate-400"
                        )}
                      />
                      {!collapsed && (
                        <span className="flex-1">{item.name}</span>
                      )}
                      {!collapsed && item.badge && (
                        <Badge variant="default" className="text-[10px] px-1.5 py-0">
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  );

                  if (collapsed) {
                    return (
                      <Tooltip key={item.name}>
                        <TooltipTrigger asChild>{link}</TooltipTrigger>
                        <TooltipContent side="right">{item.name}</TooltipContent>
                      </Tooltip>
                    );
                  }
                  return link;
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Navigation */}
        <div className="border-t border-slate-100 px-2 py-2 space-y-0.5">
          {bottomNav.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const link = (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg text-[13px] font-medium transition-colors",
                  collapsed ? "justify-center p-2.5" : "px-3 py-2",
                  isActive
                    ? "text-brand-700 bg-brand-50"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                )}
              >
                <item.icon size={16} className="flex-shrink-0" />
                {!collapsed && item.name}
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.name}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right">{item.name}</TooltipContent>
                </Tooltip>
              );
            }
            return link;
          })}
        </div>

        {/* User */}
        <div className="border-t border-slate-100 px-2 py-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg p-2 hover:bg-slate-50 transition-colors text-left",
                  collapsed && "justify-center"
                )}
              >
                <Avatar size="sm">
                  {user?.avatar_url && <AvatarImage src={user.avatar_url} />}
                  <AvatarFallback className="text-xs">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                {!collapsed && (
                  <>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {user?.name || "User"}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {user?.organization_name || "Organization"}
                      </p>
                    </div>
                    <ChevronDown size={14} className="text-slate-400" />
                  </>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side={collapsed ? "right" : "top"}
              align="start"
              className="w-56"
            >
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-slate-900">
                    {user?.name}
                  </span>
                  <span className="text-xs font-normal text-slate-500">
                    {user?.email}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings">
                  <User size={14} />
                  Profile Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings">
                  <Building2 size={14} />
                  Organization
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/billing">
                  <CreditCard size={14} />
                  Billing
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={logout}
                className="text-red-600 focus:text-red-700 focus:bg-red-50"
              >
                <LogOut size={14} />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
    </TooltipProvider>
  );
}

// ── Top Bar ──────────────────────────────────────────────

export function TopBar({
  collapsed,
  onMenuToggle,
}: {
  collapsed: boolean;
  onMenuToggle: () => void;
}) {
  const { user } = useAuthStore();
  const pathname = usePathname();

  // Generate breadcrumbs from path
  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs = segments.map((segment, i) => ({
    name: segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " "),
    href: "/" + segments.slice(0, i + 1).join("/"),
    isLast: i === segments.length - 1,
  }));

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-slate-200 glass px-4 sm:px-6">
      {/* Mobile menu toggle */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
      >
        <Menu size={18} />
      </button>

      {/* Breadcrumbs */}
      <nav className="hidden sm:flex items-center text-sm text-slate-500 gap-1.5">
        {breadcrumbs.map((crumb) => (
          <span key={crumb.href} className="flex items-center gap-1.5">
            {crumb.isLast ? (
              <span className="font-medium text-slate-900">{crumb.name}</span>
            ) : (
              <>
                <Link
                  href={crumb.href}
                  className="hover:text-slate-700 transition-colors"
                >
                  {crumb.name}
                </Link>
                <span className="text-slate-300">/</span>
              </>
            )}
          </span>
        ))}
      </nav>

      <div className="flex-1" />

      {/* Search */}
      <div className="hidden md:block relative max-w-sm w-full">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          size={15}
        />
        <input
          type="text"
          placeholder="Search contracts, clauses..."
          className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden lg:inline-flex h-5 items-center gap-1 rounded border border-slate-200 bg-white px-1.5 text-[10px] font-medium text-slate-400">
          ⌘K
        </kbd>
      </div>

      {/* Notifications */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors">
            <Bell size={18} />
            <span className="absolute top-1 right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel className="flex items-center justify-between">
            <span>Notifications</span>
            <button className="text-xs font-normal text-brand-600 hover:text-brand-700">
              Mark all read
            </button>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <div className="max-h-64 overflow-y-auto">
            {[
              {
                title: "Contract analyzed",
                desc: "Vendor Agreement with TCS — 3 high-risk clauses found",
                time: "5 min ago",
                type: "warning",
              },
              {
                title: "Compliance check complete",
                desc: "NDA with Infosys passed DPDPA compliance",
                time: "1 hr ago",
                type: "success",
              },
              {
                title: "New team member",
                desc: "Priya Sharma joined your organization",
                time: "3 hrs ago",
                type: "info",
              },
            ].map((n) => (
              <DropdownMenuItem key={n.title} className="flex-col items-start py-3 cursor-pointer">
                <div className="flex items-center gap-2 w-full">
                  <div
                    className={cn("h-2 w-2 rounded-full flex-shrink-0", {
                      "bg-amber-500": n.type === "warning",
                      "bg-green-500": n.type === "success",
                      "bg-blue-500": n.type === "info",
                    })}
                  />
                  <span className="text-sm font-medium text-slate-900 flex-1">
                    {n.title}
                  </span>
                  <span className="text-[10px] text-slate-400">{n.time}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1 pl-4">{n.desc}</p>
              </DropdownMenuItem>
            ))}
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="justify-center text-brand-600 font-medium">
            View all notifications
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Quick user menu (visible on mobile) */}
      <div className="sm:hidden">
        <Avatar size="sm">
          <AvatarFallback className="text-xs">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}

// ── Mobile Sidebar Overlay ───────────────────────────────

export function MobileSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        onClick={onClose}
      />
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-[280px] bg-white shadow-xl lg:hidden animate-slide-in-right">
        <div className="flex items-center justify-between h-14 px-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-brand">
              <Scale className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-bold text-slate-900">LegalMind India</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {navigation.map((section) => (
            <div key={section.title}>
              <p className="px-3 mb-2 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                {section.title}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-brand-50 text-brand-700"
                          : "text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <item.icon size={18} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div className="flex items-center gap-3 p-2">
            <Avatar size="sm">
              <AvatarFallback className="text-xs">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
            <button onClick={logout} className="text-slate-400 hover:text-red-500">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
