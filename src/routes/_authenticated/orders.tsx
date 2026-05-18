import { createFileRoute } from "@tanstack/react-router";
import { Empty } from "@/shared/components/Empty";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/_authenticated/orders")({
  head: () => ({ meta: [{ title: "Orders — Crepee Seven" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">{t("nav.orders")}</h1>
      <Empty title={t("empty.orders")} />
    </div>
  );
}
