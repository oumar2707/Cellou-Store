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

  // Menu mobile ouvert : on bloque le défilement de la page et Échap le ferme
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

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
      className={`fixed top-0 left-0 right-0 z-50 transition-[padding,background-color,box-shadow] duration-300 ${
        isOpen
          ? "bg-card shadow-lg border-b border-border py-3"
          : scrolled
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
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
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
                  <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-2xl shadow-xl py-2 z-50 animate-toast-in">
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
              className={`p-2 rounded-lg transition-colors ${isOpen ? "bg-primary text-white" : "text-foreground bg-foreground/5 hover:bg-foreground/10"}`}
              aria-label={isOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu mobile : panneau opaque (lisible sur toutes les pages) et voile sur le reste de l'écran */}
      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setIsOpen(false)}
            className="lg:hidden absolute top-full inset-x-0 h-dvh bg-secondary/50 backdrop-blur-[2px] cursor-default"
          />
          <div className="lg:hidden absolute top-full inset-x-0 bg-card text-foreground border-b border-border shadow-2xl max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain animate-toast-in">
            <nav aria-label="Menu principal" className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.path}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive(link.path) ? "page" : undefined}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                    isActive(link.path)
                      ? "text-primary bg-primary/10"
                      : "text-foreground hover:text-primary hover:bg-primary/5"
                  }`}
                >
                  {link.name}
                  {isActive(link.path) && <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />}
                </Link>
              ))}

              <hr className="border-border my-3" />

              {user ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-3 px-4 py-3 bg-background border border-border rounded-2xl mb-2">
                    <span className="w-10 h-10 shrink-0 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center overflow-hidden border border-primary/20">
                      {user.customer?.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={user.customer.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        user.full_name?.charAt(0).toUpperCase() || "C"
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-foreground truncate">{user.full_name}</span>
                      <span className="block text-xs text-muted truncate">{user.email}</span>
                    </span>
                  </div>
                  {[
                    { href: "/compte?tab=profile", label: "Mon compte", Icon: UserIcon, color: "text-primary" },
                    { href: "/compte?tab=orders", label: "Mes commandes", Icon: Package, color: "text-emerald-500" },
                    { href: "/compte?tab=wishlist", label: `Favoris (${wishlistCount})`, Icon: Heart, color: "text-red-500" },
                    { href: "/compte?tab=addresses", label: "Mes adresses", Icon: MapPin, color: "text-amber-500" },
                    { href: "/compte?tab=settings", label: "Paramètres", Icon: Settings, color: "text-sky-500" },
                  ].map(({ href, label, Icon, color }) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-primary/5 hover:text-primary transition-colors"
                    >
                      <Icon className={`w-4 h-4 ${color}`} />
                      <span>{label}</span>
                    </Link>
                  ))}
                  {(user.role === "admin" || user.role === "super_admin") && (
                    <Link
                      href="/admin"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-purple-500 hover:bg-purple-500/10 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Dashboard Admin</span>
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-500/10 text-left transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Se déconnecter</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <Link
                    href="/compte/connexion"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-2 border border-border bg-background text-foreground px-4 py-3 rounded-xl text-sm font-bold"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Connexion</span>
                  </Link>
                  <Link
                    href="/compte/inscription"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-2 bg-primary text-white px-4 py-3 rounded-xl text-sm font-bold shadow-md shadow-primary/20"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Inscription</span>
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
