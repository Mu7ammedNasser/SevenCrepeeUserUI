import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { OrderService } from "@/services";
import type { OrderResponseDto } from "@/types";
import { Empty } from "@/shared/components/Empty";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/orders")({
  head: () => ({ meta: [{ title: "Orders — 7Crepee" }] }),
  component: OrdersPage,
});

const isDeliveredStatus = (status?: string) => status?.toLowerCase() === "delivered";
type Translate = ReturnType<typeof useTranslation>["t"];

function OrdersPage() {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["orders", "user"],
    queryFn: () => OrderService.listUserOrders(),
  });

  const orders = Array.isArray(data) ? (data as OrderResponseDto[]) : [];
  const sortedOrders = useMemo(() => {
    const copy = [...orders];
    copy.sort((a, b) => {
      const timeA = a.createdAt ? Date.parse(a.createdAt) : 0;
      const timeB = b.createdAt ? Date.parse(b.createdAt) : 0;
      if (timeA !== timeB) return timeB - timeA;
      return b.id - a.id;
    });
    return copy;
  }, [orders]);
  const activeOrders = useMemo(
    () => sortedOrders.filter((order) => !isDeliveredStatus(order.status)),
    [sortedOrders],
  );
  const deliveredOrders = useMemo(
    () => sortedOrders.filter((order) => isDeliveredStatus(order.status)),
    [sortedOrders],
  );

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(i18n.language || "en", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
    [i18n.language],
  );
  const formatDate = (value?: string) => (value ? dateFormatter.format(new Date(value)) : "");
  const currency = t("common.currency");

  const formatStatus = (status?: string) => {
    const key = status?.toLowerCase();
    if (key === "pending") return t("orders.status.pending");
    if (key === "delivered") return t("orders.status.delivered");
    if (key === "cancelled" || key === "canceled") return t("orders.status.cancelled");
    return status || t("orders.status.unknown");
  };
  const formatPaymentMethod = (method?: string) => {
    const key = method?.toLowerCase();
    if (key === "cash") return t("orders.paymentMethodValues.cash");
    if (key === "online") return t("orders.paymentMethodValues.online");
    return method || t("orders.paymentMethodValues.unknown");
  };
  const formatPaymentStatus = (status?: string) => {
    const key = status?.toLowerCase();
    if (key === "paid") return t("orders.paymentStatusValues.paid");
    if (key === "cashondelivery") return t("orders.paymentStatusValues.cashOnDelivery");
    return status || t("orders.paymentStatusValues.unknown");
  };

  return (
    <div className="container mx-auto px-4 py-10 orders-page">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl font-bold">{t("orders.title")}</h1>
      </div>
      {isLoading ? (
        <p className="text-muted-foreground">{t("common.loading")}</p>
      ) : isError ? (
        <div className="rounded-xl border bg-card p-6 text-center">
          <p className="text-muted-foreground">{t("common.error")}</p>
          <button
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            {t("common.retry")}
          </button>
        </div>
      ) : (
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="active">
              {t("orders.active")} ({activeOrders.length})
            </TabsTrigger>
            <TabsTrigger value="delivered">
              {t("orders.delivered")} ({deliveredOrders.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="active">
            {activeOrders.length === 0 ? (
              <Empty title={t("orders.noActive")} />
            ) : (
              <div className="space-y-4">
                {activeOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    currency={currency}
                    formatDate={formatDate}
                    formatStatus={formatStatus}
                    formatPaymentMethod={formatPaymentMethod}
                    formatPaymentStatus={formatPaymentStatus}
                    t={t}
                  />
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="delivered">
            {deliveredOrders.length === 0 ? (
              <Empty title={t("orders.noDelivered")} />
            ) : (
              <div className="space-y-4">
                {deliveredOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    currency={currency}
                    formatDate={formatDate}
                    formatStatus={formatStatus}
                    formatPaymentMethod={formatPaymentMethod}
                    formatPaymentStatus={formatPaymentStatus}
                    t={t}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

interface OrderCardProps {
  order: OrderResponseDto;
  currency: string;
  formatDate: (value?: string) => string;
  formatStatus: (status?: string) => string;
  formatPaymentMethod: (method?: string) => string;
  formatPaymentStatus: (status?: string) => string;
  t: Translate;
}

function OrderCard({
  order,
  currency,
  formatDate,
  formatStatus,
  formatPaymentMethod,
  formatPaymentStatus,
  t,
}: OrderCardProps) {
  const isDelivered = isDeliveredStatus(order.status);
  const address = order.shippingAddress || order.address || t("orders.addressMissing");
  const subtotal = order.subtotal ?? 0;
  const shipping = order.shippingPrice ?? 0;
  const total = order.totalAmount ?? subtotal + shipping;
  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-lg">
            {t("orders.order")} #{order.id}
          </CardTitle>
          {order.createdAt ? (
            <p className="text-sm text-muted-foreground">
              {t("orders.placedAt")}: {formatDate(order.createdAt)}
            </p>
          ) : null}
        </div>
        <Badge variant={isDelivered ? "secondary" : "default"}>{formatStatus(order.status)}</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs uppercase text-muted-foreground">{t("orders.payment")}</p>
            <div className="text-sm">
              <span className="text-muted-foreground">{t("orders.paymentMethod")}: </span>
              <span className="font-medium">{formatPaymentMethod(order.paymentMethod)}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">{t("orders.paymentStatus")}: </span>
              <span className="font-medium">{formatPaymentStatus(order.paymentStatus)}</span>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase text-muted-foreground">{t("orders.total")}</p>
            <p className="text-lg font-semibold">
              {total} {currency}
            </p>
            <p className="text-sm text-muted-foreground">
              {t("orders.subtotal")}: {subtotal} {currency} · {t("orders.shipping")}: {shipping}{" "}
              {currency}
            </p>
          </div>
        </div>
        <Separator />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs uppercase text-muted-foreground">{t("orders.delivery")}</p>
            <p className="text-sm font-medium">{order.customerName}</p>
            <p className="text-sm text-muted-foreground">{order.phoneNumber}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase text-muted-foreground">{t("orders.address")}</p>
            <p className="text-sm whitespace-pre-line">{address}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
