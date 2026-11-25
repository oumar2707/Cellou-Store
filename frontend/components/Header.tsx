"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Sun,
  Moon,
  ShoppingBag,
  Heart,
  User as UserIcon,
  LogOut,
  Package,
  MapPin,
  Settings,
  ChevronDown,
  UserPlus,
  LogIn
} from "lucide-react";
import { useTheme } from "./ThemeContext";
import { useAuth } from "./AuthContext";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";
import Logo from "./Logo";

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = [
    { name: "Accueil", path: "/" },
    { name: "Boutique", path: "/boutique" },
    { name: "Promotions", path: "/promotions" },
    { name: "Conseils", path: "/blog" },
    { name: "FAQ", path: "/faq" },
    { name: "Contact", path: "/contact" },
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(path);
  };

  const handleLogout = () => {
    setUserDropdownOpen(false);
    logout();
    router.push("/");
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "glass shadow-lg border-b border-border py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center" aria-label="Cellou Store - Accueil">
            <Logo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.path}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(link.path)
                    ? "text-primary bg-primary/10"
                    : "text-foreground/80 hover:text-primary hover:bg-primary/5"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-foreground/5 text-foreground hover:bg-foreground/10 transition-colors"
              aria-label="Changer de thème (clair / sombre)"
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-yellow-400" />
              )}
            </button>

            {/* Wishlist Icon */}
            <Link
              href="/compte?tab=wishlist"
              className="relative p-2.5 rounded-xl bg-foreground/5 text-foreground hover:bg-foreground/10 transition-colors"
              title="Ma liste de souhaits"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Icon */}
            <Link
              href="/panier"
              className="relative p-2.5 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
              title="Mon panier"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Client Auth / Dropdown */}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2.5 bg-card border border-border px-3 py-1.5 rounded-xl hover:border-primary/50 transition-all shadow-sm"
                >
                  <div className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center overflow-hidden border border-primary/20">
                    {user.customer?.avatar_url ? (
                      <img
                  loading="lazy"
                  decoding="async" src={user.customer.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      user.full_name?.charAt(0).toUpperCase() || "C"
                    )}
                  </div>
                  <span className="text-sm font-semibold text-foreground max-w-[120px] truncate">
                    {user.full_name}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-muted transition-transform duration-200 ${userDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-2.5 border-b border-border">
                      <p className="text-xs font-semibold text-muted">Connecté en tant que</p>
                      <p className="text-sm font-bold text-foreground truncate">{user.full_name}</p>
                      <p className="text-xs text-muted truncate">{user.email}</p>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/compte?tab=profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-sm text-foreground/80 hover:text-primary hover:bg-primary/5 transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-primary" />
                        <span>Mon compte</span>
                      </Link>
                      <Link
                        href="/compte?tab=orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-sm text-foreground/80 hover:text-primary hover:bg-primary/5 transition-colors"
                      >
                        <Package className="w-4 h-4 text-emerald-500" />
                        <span>Mes commandes</span>
                      </Link>
                      <Link
                        href="/compte?tab=wishlist"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-sm text-foreground/80 hover:text-primary hover:bg-primary/5 transition-colors"
                      >
                        <Heart className="w-4 h-4 text-red-500" />
                        <span>Ma liste de souhaits</span>
                      </Link>
                      <Link
                        href="/compte?tab=addresses"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-sm text-foreground/80 hover:text-primary hover:bg-primary/5 transition-colors"
                      >
                        <MapPin className="w-4 h-4 text-amber-500" />
                        <span>Mes adresses</span>
                      </Link>
                      <Link
                        href="/compte?tab=settings"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-sm text-foreground/80 hover:text-primary hover:bg-primary/5 transition-colors"
                      >
                        <Settings className="w-4 h-4 text-sky-500" />
                        <span>Paramètres</span>
                      </Link>

                      {(user.role === "admin" || user.role === "super_admin") && (
                        <Link
                          href="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center space-x-3 px-4 py-2 text-sm text-purple-500 font-bold hover:bg-purple-500/10 transition-colors"
                        >
                          <Settings className="w-4 h-4" />
                          <span>Dashboard Admin</span>
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-border pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-red-500 font-medium hover:bg-red-500/10 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Déconnexion</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/compte/connexion"
                  className="flex items-center space-x-1.5 border border-border hover:border-primary text-foreground hover:text-primary px-3.5 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Se connecter</span>
                </Link>
                <Link
                  href="/compte/inscription"
                  className="flex items-center space-x-1.5 bg-primary text-white hover:bg-primary-hover px-3.5 py-2 rounded-xl text-xs font-bold shadow-md shadow-primary/20 transition-all transform hover:-translate-y-0.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Créer un compte</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Buttons */}
          <div className="flex lg:hidden items-center space-x-2">
            <Link
              href="/panier"
              className="md:hidden relative p-2 rounded-lg bg-primary/10 text-primary"
              aria-label={`Panier (${cartCount} article${cartCount > 1 ? "s" : ""})`}
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              onClick={toggleTheme}
              className="md:hidden p-2 rounded-lg bg-foreground/5 text-foreground hover:bg-foreground/10 transition-colors"
              aria-label="Changer de thème (clair / sombre)"
            >
              {theme === "light" ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5 text-yellow-400" />
              )}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-foreground hover:bg-foreground/5 transition-colors"
              aria-label={isOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="lg:hidden glass border-b border-border absolute top-full left-0 right-0 py-4 px-6 shadow-xl animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.path}
                onClick={() => setIsOpen(false)}
                className={`px-4 py-2.5 rounded-xl text-base font-semibold transition-all ${
                  isActive(link.path)
                    ? "text-primary bg-primary/10"
                    : "text-foreground/80 hover:text-primary hover:bg-primary/5"
                }`}
              >
                {link.name}
              </Link>
            ))}

            <hr className="border-border my-2" />

            {user ? (
              <div className="space-y-1">
                <div className="px-4 py-2 bg-primary/5 rounded-xl mb-2">
                  <p className="text-xs text-muted">Connecté en tant que</p>
                  <p className="text-sm font-bold text-foreground">{user.full_name}</p>
                </div>
                <Link
                  href="/compte?tab=profile"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground/80 hover:bg-primary/5"
                >
                  <UserIcon className="w-4 h-4 text-primary" />
                  <span>Mon compte</span>
                </Link>
                <Link
                  href="/compte?tab=orders"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground/80 hover:bg-primary/5"
                >
                  <Package className="w-4 h-4 text-emerald-500" />
                  <span>Mes commandes</span>
                </Link>
                <Link
                  href="/compte?tab=wishlist"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground/80 hover:bg-primary/5"
                >
                  <Heart className="w-4 h-4 text-red-500" />
                  <span>Favoris ({wishlistCount})</span>
                </Link>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-500/10 text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Se déconnecter</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                  href="/compte/connexion"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center space-x-2 border border-border text-foreground px-4 py-3 rounded-xl text-sm font-bold"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Connexion</span>
                </Link>
                <Link
                  href="/compte/inscription"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center space-x-2 bg-primary text-white px-4 py-3 rounded-xl text-sm font-bold shadow-md shadow-primary/20"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Inscription</span>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
