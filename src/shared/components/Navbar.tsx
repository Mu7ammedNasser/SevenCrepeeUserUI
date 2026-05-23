import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ShoppingBag, LogOut, Globe, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { useAuth } from "@/features/auth/store";
import { useUI } from "@/features/cart/store";
import { useQuery } from "@tanstack/react-query";
import { CartService } from "@/services";

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, logout } = useAuth();
  const openCart = useUI((s) => s.openCart);
  const closeCart = useUI((s) => s.closeCart);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const { data: cart } = useQuery({
    queryKey: ["cart"],
    queryFn: CartService.get,
    enabled: isAuthenticated,
    retry: false,
  });
  const count = cart?.items?.reduce((a, i) => a + (i.quantity || 0), 0) || 0;

  const switchLang = () => {
    closeCart();
    setOpen(false);
    const next = i18n.language?.startsWith("ar") ? "en" : "ar";
    i18n.changeLanguage(next);
  };

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("theme") : null;
    const prefersDark =
      typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const next = stored === "dark" || stored === "light" ? stored : prefersDark ? "dark" : "light";
    setTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", next === "dark");
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", next === "dark");
    }
    if (typeof window !== "undefined") {
      localStorage.setItem("theme", next);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2">
          <Logo />
          <span className="font-bold text-lg">{t("brand")}</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link
            to="/"
            className="hover:text-primary"
            activeProps={{ className: "text-primary font-semibold" }}
          >
            {t("nav.home")}
          </Link>
          <Link
            to="/menu"
            className="hover:text-primary"
            activeProps={{ className: "text-primary font-semibold" }}
          >
            {t("nav.menu")}
          </Link>
          {isAuthenticated && (
            <Link
              to="/orders"
              className="hover:text-primary"
              activeProps={{ className: "text-primary font-semibold" }}
            >
              {t("nav.orders")}
            </Link>
          )}
          <Link
            to="/about"
            className="hover:text-primary"
            activeProps={{ className: "text-primary font-semibold" }}
          >
            {t("nav.about")}
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <button
            onClick={switchLang}
            className="h-9 w-9 grid place-items-center rounded-lg hover:bg-muted"
            aria-label="Language"
          >
            <Globe className="h-5 w-5" />
          </button>
          <button
            onClick={toggleTheme}
            className="h-9 w-9 grid place-items-center rounded-lg hover:bg-muted"
            aria-label="Theme"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            onClick={openCart}
            className="relative h-9 w-9 grid place-items-center rounded-lg hover:bg-muted"
            aria-label="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -top-1 -end-1 text-[10px] bg-primary text-primary-foreground rounded-full h-5 min-w-5 px-1 grid place-items-center">
                {count}
              </span>
            )}
          </button>
          {isAuthenticated ? (
            <>
              <button
                onClick={logout}
                className="hidden sm:grid h-9 w-9 place-items-center rounded-lg hover:bg-muted"
                aria-label="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login" className="px-3 py-1.5 text-sm rounded-lg hover:bg-muted">
                {t("nav.login")}
              </Link>
              <Link
                to="/signup"
                className="px-3 py-1.5 text-sm rounded-lg bg-primary text-primary-foreground hover:opacity-90"
              >
                {t("nav.signup")}
              </Link>
            </div>
          )}
          <button
            className="sm:hidden h-9 w-9 grid place-items-center rounded-lg hover:bg-muted"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="sm:hidden border-t bg-background">
          <div className="container mx-auto px-4 py-3 flex flex-col gap-2">
            <Link to="/" onClick={() => setOpen(false)} className="py-2">
              {t("nav.home")}
            </Link>
            <Link to="/menu" onClick={() => setOpen(false)} className="py-2">
              {t("nav.menu")}
            </Link>
            {isAuthenticated && (
              <Link to="/orders" onClick={() => setOpen(false)} className="py-2">
                {t("nav.orders")}
              </Link>
            )}
            <Link to="/about" onClick={() => setOpen(false)} className="py-2">
              {t("nav.about")}
            </Link>
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="py-2 text-start"
                >
                  {t("nav.logout")}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="py-2">
                  {t("nav.login")}
                </Link>
                <Link to="/signup" onClick={() => setOpen(false)} className="py-2">
                  {t("nav.signup")}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
