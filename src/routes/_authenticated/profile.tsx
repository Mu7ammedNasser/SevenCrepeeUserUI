import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/features/auth/store";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Profile — 7Crepee" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  return (
    <div className="container mx-auto px-4 py-10 max-w-md">
      <h1 className="text-3xl font-bold mb-6">{t("nav.profile")}</h1>
      <div className="rounded-2xl border bg-card p-5 space-y-2">
        <p>
          <span className="text-muted-foreground text-sm">{t("auth.email")}: </span>
          {user?.email}
        </p>
        {user?.firstName && (
          <p>
            <span className="text-muted-foreground text-sm">{t("auth.firstName")}: </span>
            {user.firstName} {user?.lastName}
          </p>
        )}
      </div>
      <button onClick={logout} className="mt-6 w-full h-11 rounded-xl border font-semibold">
        {t("nav.logout")}
      </button>
    </div>
  );
}
