import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { CartService, OrderService, ProductService } from "@/services";
import type { OrderDetailsDto, OrderItemDto, OrderResponseDto, Product } from "@/types";
import { Empty } from "@/shared/components/Empty";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/orders")({
  head: () => ({ meta: [{ title: "Orders — 7Crepee" }] }),
  component: OrdersPage,
});

const isDeliveredStatus = (status?: string) => status?.toLowerCase() === "delivered";
const isCancelledStatus = (status?: string) => {
  const key = status?.toLowerCase();
  return key === "cancelled" || key === "canceled";
};
type Translate = ReturnType<typeof useTranslation>["t"];

function OrdersPage() {
  const { t, i18n } = useTranslation();
  const {
    data = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<OrderResponseDto[]>({
    queryKey: ["orders", "user"],
    queryFn: () => OrderService.listUserOrders(),
  });

  const orders = Array.isArray(data) ? data : [];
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
    () =>
      sortedOrders.filter(
        (order) => !isDeliveredStatus(order.status) && !isCancelledStatus(order.status),
      ),
    [sortedOrders],
  );
  const deliveredOrders = useMemo(
    () => sortedOrders.filter((order) => isDeliveredStatus(order.status)),
    [sortedOrders],
  );
  const cancelledOrders = useMemo(
    () => sortedOrders.filter((order) => isCancelledStatus(order.status)),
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
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="all">{t("orders.all")}</TabsTrigger>
            <TabsTrigger value="active">{t("orders.active")}</TabsTrigger>
            <TabsTrigger value="delivered">{t("orders.delivered")}</TabsTrigger>
            <TabsTrigger value="cancelled">{t("orders.cancelled")}</TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            {sortedOrders.length === 0 ? (
              <Empty title={t("orders.noAll")} />
            ) : (
              <div className="space-y-4">
                {sortedOrders.map((order) => (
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
          <TabsContent value="cancelled">
            {cancelledOrders.length === 0 ? (
              <Empty title={t("orders.noCancelled")} />
            ) : (
              <div className="space-y-4">
                {cancelledOrders.map((order) => (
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
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsQuery = useQuery<OrderDetailsDto>({
    queryKey: ["orders", "details", order.id],
    queryFn: () => OrderService.getDetails(order.id),
    enabled: detailsOpen,
  });
  const detailItems = detailsQuery.data?.items ?? [];
  const itemQueries = useQueries({
    queries: detailItems.map((item) => ({
      queryKey: ["product", item.productId],
      queryFn: () => ProductService.get(item.productId),
      enabled: detailsOpen,
      staleTime: 5 * 60 * 1000,
    })),
  });
  const productById = new Map<number, Product>();
  detailItems.forEach((item, index) => {
    const product = itemQueries[index]?.data;
    if (product) productById.set(item.productId, product);
  });
  const reorder = useMutation({
    mutationFn: async () => {
      const details = detailsQuery.data ?? (await OrderService.getDetails(order.id));
      const items = details?.items ?? [];
      if (items.length === 0) throw new Error("No items");
      for (const item of items) {
        await CartService.add({
          productId: item.productId,
          variantId: item.variantId ?? undefined,
          quantity: item.quantity ?? 1,
          extraIds: item.extras?.map((extra) => extra.extraId ?? extra.id),
          notes: item.note ?? undefined,
        });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      toast.success(t("orders.reorderSuccess"));
      navigate({ to: "/checkout" });
    },
    onError: () => toast.error(t("orders.reorderFailed")),
  });
  const isDelivered = isDeliveredStatus(order.status);
  const isCancelled = isCancelledStatus(order.status);
  const canReorder = isDelivered || isCancelled;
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
        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => setDetailsOpen(true)}>
            {t("orders.details")}
          </Button>
          <Button onClick={() => reorder.mutate()} disabled={!canReorder || reorder.isPending}>
            {reorder.isPending ? t("orders.reordering") : t("orders.reorder")}
          </Button>
        </div>
      </CardContent>
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader className="text-start">
            <DialogTitle>
              {t("orders.details")} · {t("orders.order")} #{order.id}
            </DialogTitle>
            {order.createdAt ? (
              <DialogDescription>
                {t("orders.placedAt")}: {formatDate(order.createdAt)}
              </DialogDescription>
            ) : null}
          </DialogHeader>
          {detailsQuery.isLoading ? (
            <p className="text-muted-foreground">{t("common.loading")}</p>
          ) : detailsQuery.isError ? (
            <div className="rounded-lg border bg-card p-4 text-center">
              <p className="text-muted-foreground">{t("common.error")}</p>
              <button
                onClick={() => detailsQuery.refetch()}
                className="mt-3 inline-flex items-center justify-center rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
              >
                {t("common.retry")}
              </button>
            </div>
          ) : detailItems.length === 0 ? (
            <p className="text-muted-foreground">{t("orders.detailsEmpty")}</p>
          ) : (
            <div className="space-y-3">
              <div className="text-sm font-semibold">
                {t("orders.items")} ({detailItems.length})
              </div>
              <ul className="space-y-3">
                {detailItems.map((item) => (
                  <li key={item.id}>
                    <OrderItemRow
                      item={item}
                      product={productById.get(item.productId)}
                      currency={currency}
                      t={t}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

interface OrderItemRowProps {
  item: OrderItemDto;
  product?: Product;
  currency: string;
  t: Translate;
}

function OrderItemRow({ item, product, currency, t }: OrderItemRowProps) {
  const rawItem = item as any;
  const qty = item.quantity ?? 1;
  const unitPrice = item.unitPrice ?? 0;
  const itemTotal = unitPrice * qty;
  const extrasLabel = item.extras?.length
    ? item.extras
        .map((extra) =>
          extra.quantity > 1 ? `${extra.extraName} x${extra.quantity}` : extra.extraName,
        )
        .join(", ")
    : "";
  const displayName =
    item.productName ||
    rawItem?.product?.nameEn ||
    rawItem?.product?.nameAr ||
    `#${item.productId}`;
  const variantLabel = item.variantName || rawItem?.variant?.nameEn || rawItem?.variant?.nameAr;
  const imageUrl =
    rawItem?.imageUrl ||
    rawItem?.productImageUrl ||
    rawItem?.product?.imageUrl ||
    product?.imageUrl;
  return (
    <div className="flex gap-3 rounded-xl border p-3">
      <div className="h-16 w-16 rounded-lg bg-muted overflow-hidden flex-shrink-0">
        {imageUrl ? (
          <img src={imageUrl} alt={displayName} className="h-full w-full object-cover" />
        ) : null}
      </div>
      <div className="flex-1 min-w-0 space-y-1">
        <p className="font-medium text-sm truncate">{displayName}</p>
        {variantLabel ? (
          <p className="text-xs text-muted-foreground truncate">{variantLabel}</p>
        ) : null}
        {extrasLabel ? (
          <p className="text-xs text-muted-foreground">
            {t("orders.extras")}: {extrasLabel}
          </p>
        ) : null}
        {item.note ? (
          <p className="text-xs text-muted-foreground">
            {t("orders.notes")}: {item.note}
          </p>
        ) : null}
        <p className="text-xs text-muted-foreground">
          {t("orders.quantity")}: {qty}
        </p>
      </div>
      <div className="text-end text-sm whitespace-nowrap">
        <p className="font-semibold">
          {itemTotal} {currency}
        </p>
        <p className="text-xs text-muted-foreground">
          {t("orders.unitPrice")}: {unitPrice} {currency}
        </p>
      </div>
    </div>
  );
}
