import { useTranslation } from "react-i18next";
import { Logo } from "./Logo";

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-20 border-t bg-card">
      <div className="container mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            <p className="font-bold">{t("brand")}</p>
            <p className="text-sm text-muted-foreground">{t("tagline")}</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Crepee Seven</p>
      </div>
    </footer>
  );
}
