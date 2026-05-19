import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthService } from "@/services";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/confirm-email")({
  head: () => ({ meta: [{ title: "Confirm email — 7Crepee" }] }),
  validateSearch: (s: Record<string, unknown>) => ({
    UserId: (s.UserId as string) || "",
    Token: (s.Token as string) || "",
  }),
  component: ConfirmEmailPage,
});

function ConfirmEmailPage() {
  const { t } = useTranslation();
  const { UserId, Token } = Route.useSearch();
  const [status, setStatus] = useState<"loading" | "ok" | "err">("loading");

  useEffect(() => {
    if (!UserId || !Token) {
      setStatus("err");
      return;
    }
    AuthService.confirmEmail(UserId, Token)
      .then(() => setStatus("ok"))
      .catch(() => setStatus("err"));
  }, [UserId, Token]);

  return (
    <div className="container mx-auto px-4 py-20 max-w-md text-center">
      {status === "loading" && <p>{t("common.loading")}</p>}
      {status === "ok" && (
        <>
          <h1 className="text-3xl font-bold mb-3">✓</h1>
          <p className="mb-6">{t("common.success")}</p>
          <Link
            to="/login"
            className="px-5 h-11 inline-flex items-center rounded-xl bg-primary text-primary-foreground font-semibold"
          >
            {t("auth.login")}
          </Link>
        </>
      )}
      {status === "err" && <p className="text-destructive">{t("common.error")}</p>}
    </div>
  );
}
