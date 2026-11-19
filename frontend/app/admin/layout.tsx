"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, ShoppingBag, Wrench, FileText, HelpCircle,
  Inbox, Settings, Users, Tag, LogOut, Menu, X,
  Smartphone, ChevronRight, Bell, ShoppingCart, Award, UserCheck,
  PackageCheck, Ticket, Star, Image, FileSpreadsheet, ShieldAlert, Sun, Moon
} from "lucide-react";
import { AuthProvider, useAuth } from "../../components/AuthContext";
import { ThemeProvider, useTheme } from "../../components/ThemeContext";

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Commandes", href: "/admin/orders", icon: ShoppingCart },
  { label: "Produits", href: "/admin/products", icon: ShoppingBag },
  { label: "Catégories", href: "/admin/categories", icon: Tag },
  { label: "Marques", href: "/admin/brands", icon: Award },
  { label: "Clients", href: "/admin/customers", icon: UserCheck },
  { label: "Stocks", href: "/admin/stocks", icon: PackageCheck },
  { label: "Coupons & Promos", href: "/admin/coupons", icon: Ticket },
  { label: "Leads & Devis", href: "/admin/leads", icon: Inbox },
  { label: "Services", href: "/admin/services", icon: Wrench },
  { label: "Avis Clients", href: "/admin/reviews", icon: Star },
  { label: "Bannières", href: "/admin/banners", icon: Image },
  { label: "Blog", href: "/admin/blog", icon: FileText },
  { label: "FAQ", href: "/admin/faq", icon: HelpCircle },
  { label: "Paramètres", href: "/admin/settings", icon: Settings },
  { label: "Administrateurs", href: "/admin/users", icon: Users, superAdminOnly: true },
  { label: "Journal d'Audit", href: "/admin/audit", icon: ShieldAlert, superAdminOnly: true },
];

function AdminSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  const visibleItems = navItems.filter(
    (item) => !item.superAdminOnly || user?.role === "super_admin"
  );

  return (
    <aside className="flex flex-col h-full bg-card dark:bg-[#090d16] border-r border-border dark:border-white/5 w-64 shrink-0">
      {/* Logo */}
      <div className="p-5 border-b border-border dark:border-white/5 flex items-center justify-between">
        <Link href="/admin" className="flex items-center space-x-2.5">
          <div className="w-8 h-8 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center">
            <Smartphone className="w-4 h-4 text-primary" />
          </div>
          <div>
            <span className="text-sm font-display font-extrabold text-white">
              <span className="text-primary">AOD</span> Admin
            </span>
          </div>
        </Link>
        {onClose && (
          <button onClick={onClose} className="text-muted dark:text-slate-400 hover:text-foreground dark:hover:text-white lg:hidden">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-grow p-3 space-y-0.5 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all group ${
                active
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-muted dark:text-slate-400 hover:text-primary dark:hover:text-white hover:bg-primary/5 dark:hover:bg-white/5"
              }`}
            >
              <span className="flex items-center space-x-3">
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </span>
              {active && <ChevronRight className="w-3.5 h-3.5" />}
            </Link>
          );
        })}
      </nav>

      {/* User info + Logout */}
      <div className="p-4 border-t border-border dark:border-white/5">
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-xs">
            {user?.full_name?.charAt(0) || "A"}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-foreground dark:text-white truncate">{user?.full_name || "Admin"}</p>
            <p className="text-xs text-muted dark:text-slate-500 truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold text-muted dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Se déconnecter</span>
        </button>
      </div>
    </aside>
  );
}

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (!isLoading && !isLoginPage) {
      if (!user) {
        router.replace("/admin/login");
      } else if (user.role === "customer") {
        router.replace("/compte");
      }
    }
  }, [user, isLoading, router, isLoginPage]);


  // Sur la page login, on rend directement le contenu (pas de sidebar)
  if (isLoginPage) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background dark:bg-[#090d16] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted dark:text-slate-400 text-sm">Vérification de la session...</p>
        </div>
      </div>
    );
  }

  // Un client connecté ne doit jamais voir le back-office (même brièvement)
  if (!user || user.role === "customer") return null;

  return (
    <div className="min-h-screen bg-background dark:bg-[#0c1120] flex">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex">
        <AdminSidebar />
      </div>

      {/* Mobile Sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10">
            <AdminSidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-grow flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-card dark:bg-[#090d16] border-b border-border dark:border-white/5 px-4 sm:px-6 py-4 flex items-center justify-between shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-muted dark:text-slate-400 hover:text-foreground dark:hover:text-white p-1"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-foreground/5 dark:bg-white/5 text-foreground dark:text-slate-400 hover:bg-foreground/10 dark:hover:bg-white/10 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-yellow-400" />
              )}
            </button>
            <Link
              href="/"
              target="_blank"
              className="text-xs text-muted dark:text-slate-500 hover:text-foreground dark:hover:text-slate-300 transition-colors border border-border dark:border-white/10 px-3 py-1.5 rounded-lg"
            >
              Voir le site →
            </Link>
            <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-xs">
              {user.full_name?.charAt(0)}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-grow p-4 sm:p-6 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AdminLayoutInner>{children}</AdminLayoutInner>
      </AuthProvider>
    </ThemeProvider>
  );
}

