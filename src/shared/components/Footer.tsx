import { useTranslation } from "react-i18next";
import { Facebook, Instagram } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="relative mt-20 overflow-hidden">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0 -top-24">
        <div className="absolute left-1/4 top-0 h-64 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute right-1/4 top-8 h-48 w-72 rounded-full bg-primary/8 blur-2xl" />
      </div>

      {/* Top divider with gradient */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="relative bg-gradient-to-b from-card/60 to-background backdrop-blur-sm">
        <div className="container mx-auto px-4 py-16">
          <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
            {/* Brand */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-2 ring-1 ring-primary/20">
                  <Logo />
                </div>
                <div>
                  <p className="text-lg font-bold tracking-tight">{t("brand")}</p>
                  <p className="text-xs text-muted-foreground">{t("tagline")}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-xs">
                {t("hero.subtitle")}
              </p>
              <div className="h-px w-16 bg-gradient-to-r from-primary to-transparent" />
            </div>

            {/* Quick Access */}
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <div className="h-3 w-0.5 rounded-full bg-primary" />
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Quick Access
                </p>
              </div>
              <nav className="grid gap-1">
                {[
                  { href: "/", label: t("nav.home") },
                  { href: "/menu", label: t("nav.menu") },
                  { href: "/about", label: t("nav.about") },
                  { href: "/login", label: t("nav.login") },
                ].map(({ href, label }) => (
                  <a
                    key={href}
                    href={href}
                    className="group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-all duration-200 hover:bg-primary/5 hover:text-foreground hover:translate-x-1"
                  >
                    <span className="h-px w-3 bg-primary/40 transition-all duration-200 group-hover:w-5 group-hover:bg-primary" />
                    {label}
                  </a>
                ))}
              </nav>
            </div>

            {/* Connect */}
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <div className="h-3 w-0.5 rounded-full bg-primary" />
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Connect
                </p>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href="https://www.facebook.com/profile.php?id=61570948021006"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="group flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card transition-all duration-200 hover:border-primary/50 hover:bg-primary/10 hover:shadow-md hover:shadow-primary/10 hover:-translate-y-0.5"
                >
                  <Facebook className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                </a>

                <a
                  href="https://www.instagram.com/7crepee/?hl=en"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="group flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card transition-all duration-200 hover:border-primary/50 hover:bg-primary/10 hover:shadow-md hover:shadow-primary/10 hover:-translate-y-0.5"
                >
                  <Instagram className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                </a>

                <a
                  href="https://wa.me/201146404172"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  className="group flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card transition-all duration-200 hover:border-primary/50 hover:bg-primary/10 hover:shadow-md hover:shadow-primary/10 hover:-translate-y-0.5"
                >
                  <svg
                    viewBox="0 0 32 32"
                    aria-hidden="true"
                    className="h-4 w-4 fill-current text-muted-foreground transition-colors group-hover:text-primary"
                  >
                    <path d="M19.11 17.79c-.29-.14-1.7-.84-1.97-.93-.27-.1-.46-.14-.66.14-.19.29-.76.93-.93 1.12-.17.19-.34.21-.63.07-.29-.14-1.22-.45-2.33-1.42-.86-.77-1.44-1.72-1.61-2.01-.17-.29-.02-.45.12-.6.12-.12.29-.34.43-.51.14-.17.19-.29.29-.48.1-.19.05-.36-.02-.5-.07-.14-.66-1.59-.9-2.18-.24-.58-.48-.5-.66-.51-.17-.01-.36-.01-.55-.01-.19 0-.5.07-.76.36-.26.29-1 1-1 2.44 0 1.44 1.03 2.83 1.17 3.03.14.19 2.03 3.1 4.92 4.35.69.3 1.23.48 1.65.61.69.22 1.31.19 1.8.12.55-.08 1.7-.69 1.94-1.36.24-.67.24-1.24.17-1.36-.07-.12-.26-.19-.55-.33ZM16 3.06c-7.15 0-12.94 5.79-12.94 12.94 0 2.28.6 4.44 1.66 6.33L3.06 28.94l6.77-1.63A12.88 12.88 0 0 0 16 28.94c7.15 0 12.94-5.79 12.94-12.94S23.15 3.06 16 3.06Zm0 23.39c-2.06 0-3.98-.6-5.6-1.63l-.4-.24-4.02.96.98-3.92-.26-.42a10.92 10.92 0 1 1 9.3 5.25Z" />
                  </svg>
                </a>
              </div>

              <p className="text-xs text-muted-foreground/70 leading-relaxed">
                Follow us for updates,
                <br />
                offers & behind-the-scenes.
              </p>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 flex flex-col items-center justify-center gap-3 border-t border-border/50 pt-6 md:flex-row">
            <p className="text-xs text-muted-foreground/60">
              © {new Date().getFullYear()}{" "}
              <span className="text-muted-foreground font-medium">7Crepee</span>. All rights
              reserved.
            </p>
            <p className="text-xs text-muted-foreground/40 transition-colors hover:text-muted-foreground/70">
              Crafted with care by <span className="font-medium">Nasser</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
