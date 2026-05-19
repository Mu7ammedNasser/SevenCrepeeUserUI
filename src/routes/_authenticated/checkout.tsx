import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { AreaService, CartService, OrderService } from "@/services";
import { useLocalized } from "@/shared/hooks/useLocalized";

// ─── Route ───────────────────────────────────────────────────────────────────

export const Route = createFileRoute("/_authenticated/checkout")({
  head: () => ({ meta: [{ title: "Checkout — 7Crepee" }] }),
  component: CheckoutPage,
});

// ─── Schema ──────────────────────────────────────────────────────────────────

const checkoutSchema = z.object({
  customerName: z.string().min(2),
  phoneNumber: z.string().min(6),
  areaId: z.coerce.number().min(1),
  shippingAddress: z.string().min(3),
  paymentMethod: z.enum(["cash", "online"]),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function resolvePaymentUrl(data: unknown): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  const d = data as Record<string, unknown>;
  if (typeof d.paymentUrl === "string") return d.paymentUrl;
  if (typeof d.url === "string") return d.url;
  const nested = d.data;
  if (typeof nested === "string") return nested;
  if (nested && typeof nested === "object") {
    const n = nested as Record<string, unknown>;
    if (typeof n.paymentUrl === "string") return n.paymentUrl;
  }
  return undefined;
}

function calcSubtotal(items: CartItem[] = []): number {
  return items.reduce((acc, item) => {
    const price =
      item.totalPrice ?? (item.unitPrice ?? item.product?.basePrice ?? 0) * (item.quantity || 1);
    return acc + price;
  }, 0);
}

// ─── Types ───────────────────────────────────────────────────────────────────

interface CartItem {
  totalPrice?: number;
  unitPrice?: number;
  quantity?: number;
  product?: { basePrice?: number };
}

// ─── Sub-components ──────────────────────────────────────────────────────────

interface FieldErrorProps {
  message?: string;
}

function FieldError({ message }: FieldErrorProps) {
  if (!message) return null;
  return <p className="text-xs text-destructive mt-1">{message}</p>;
}

interface OrderSummaryProps {
  subtotal: number;
  shipping: number;
  currency: string;
  labels: {
    subtotal: string;
    shipping: string;
    total: string;
  };
}

function OrderSummary({ subtotal, shipping, currency, labels }: OrderSummaryProps) {
  return (
    <div className="rounded-2xl border bg-card p-4 space-y-1 text-sm">
      <SummaryRow label={labels.subtotal} value={subtotal} currency={currency} />
      <SummaryRow label={labels.shipping} value={shipping} currency={currency} />
      <div className="border-t mt-2 pt-2">
        <SummaryRow label={labels.total} value={subtotal + shipping} currency={currency} bold />
      </div>
    </div>
  );
}

interface SummaryRowProps {
  label: string;
  value: number;
  currency: string;
  bold?: boolean;
}

function SummaryRow({ label, value, currency, bold }: SummaryRowProps) {
  return (
    <div className={`flex justify-between ${bold ? "font-bold" : ""}`}>
      <span>{label}</span>
      <span>
        {value} {currency}
      </span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function CheckoutPage() {
  const { t, pick } = useLocalized();
  const navigate = useNavigate();

  const { data: areas = [] } = useQuery({ queryKey: ["areas"], queryFn: AreaService.list });
  const { data: cart } = useQuery({ queryKey: ["cart"], queryFn: CartService.get });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { paymentMethod: "cash" },
  });

  const selectedAreaId = Number(watch("areaId"));
  const selectedArea = areas.find((a) => a.id === selectedAreaId);
  const subtotal = calcSubtotal(cart?.items);
  const shipping = selectedArea?.shippingPrice ?? 0;

  const { mutate, isPending } = useMutation({
    mutationFn: (values: CheckoutFormValues) =>
      OrderService.place({
        ...values,
        paymentMethod: values.paymentMethod === "cash" ? "Cash" : "Online",
      }),
    onSuccess: (data, values) => {
      const url = resolvePaymentUrl(data);
      if (values.paymentMethod === "online" && url) {
        window.location.href = url;
        return;
      }
      if (values.paymentMethod === "cash") {
        toast.success(t("checkout.orderPlaced"));
        navigate({ to: "/" });
        return;
      }
      toast.success(t("common.success"));
      navigate({ to: "/" });
    },
    onError: (err: unknown) => {
      const e = err as {
        response?: { data?: { message?: string; title?: string } };
        message?: string;
      };
      const msg = e?.response?.data?.message ?? e?.response?.data?.title ?? e?.message;
      toast.error(msg ?? t("common.error"));
    },
  });

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">{t("checkout.title")}</h1>

      <form onSubmit={handleSubmit((values) => mutate(values))} className="space-y-4">
        {/* Name & Phone */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">{t("checkout.name")}</label>
            <input
              {...register("customerName")}
              className="mt-1 w-full h-11 rounded-xl border bg-background px-4"
            />
            <FieldError message={errors.customerName?.message} />
          </div>

          <div>
            <label className="text-sm font-medium">{t("checkout.phone")}</label>
            <input
              {...register("phoneNumber")}
              className="mt-1 w-full h-11 rounded-xl border bg-background px-4"
            />
            <FieldError message={errors.phoneNumber?.message} />
          </div>
        </div>

        {/* Area */}
        <div>
          <label className="text-sm font-medium">{t("checkout.area")}</label>
          <select
            {...register("areaId")}
            className="mt-1 w-full h-11 rounded-xl border bg-background px-4"
          >
            <option value="">—</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {pick(a, "name")} ({a.shippingPrice} {t("common.currency")})
              </option>
            ))}
          </select>
          <FieldError message={errors.areaId?.message} />
        </div>

        {/* Shipping Address */}
        <div>
          <label className="text-sm font-medium">{t("checkout.address")}</label>
          <textarea
            {...register("shippingAddress")}
            rows={3}
            className="mt-1 w-full rounded-xl border bg-background px-4 py-2"
          />
          <FieldError message={errors.shippingAddress?.message} />
        </div>

        {/* Payment Method */}
        <div>
          <label className="text-sm font-medium block mb-2">{t("checkout.payment")}</label>
          <div className="grid grid-cols-2 gap-2">
            {(["cash", "online"] as const).map((method) => (
              <label
                key={method}
                className="p-3 rounded-xl border cursor-pointer flex items-center gap-2 has-[:checked]:border-primary has-[:checked]:bg-primary/5"
              >
                <input type="radio" value={method} {...register("paymentMethod")} />
                {t(`checkout.${method}`)}
              </label>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <OrderSummary
          subtotal={subtotal}
          shipping={shipping}
          currency={t("common.currency")}
          labels={{
            subtotal: t("cart.subtotal"),
            shipping: t("checkout.shipping"),
            total: t("checkout.total"),
          }}
        />

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-60"
        >
          {isPending ? t("common.loading") : t("checkout.place")}
        </button>
      </form>
    </div>
  );
}
