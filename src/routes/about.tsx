import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About — Crepee Seven" }] }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl md:text-4xl font-bold mb-4">{t("about.title")}</h1>
      <p className="text-muted-foreground mb-4">{t("about.body1")}</p>
      <p className="text-muted-foreground mb-6">{t("about.body2")}</p>
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">{t("about.values.fresh")}</p>
          <p className="font-semibold mt-1">{t("about.values.freshDesc")}</p>
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">{t("about.values.craft")}</p>
          <p className="font-semibold mt-1">{t("about.values.craftDesc")}</p>
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">{t("about.values.care")}</p>
          <p className="font-semibold mt-1">{t("about.values.careDesc")}</p>
        </div>
      </div>
    </div>
  );
}
