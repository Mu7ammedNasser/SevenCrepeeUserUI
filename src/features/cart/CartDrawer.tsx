import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useUI } from "@/features/cart/store";
import { useAuth } from "@/features/auth/store";
import { CartService } from "@/services";
import { useLocalized } from "@/shared/hooks/useLocalized";
import { Empty } from "@/shared/components/Empty";

export function CartDrawer() {
  const { isCartOpen, closeCart } = useUI();
  const { isAuthenticated } = useAuth();
  const { t, pick } = useLocalized();
  const qc = useQueryClient();
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");
  const [skipTransition, setSkipTransition] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const el = document.documentElement;
    const readDir = () => (el.getAttribute("dir") === "rtl" ? "rtl" : "ltr");
    setDir(readDir());

    const observer = new MutationObserver(() => {
      const next = readDir();
      setSkipTransition(true);
      setDir(next);
      window.setTimeout(() => setSkipTransition(false), 0);
    });

    observer.observe(el, { attributes: true, attributeFilter: ["dir"] });
    return () => observer.disconnect();
  }, []);

  const { data: cart, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: CartService.get,
    enabled: isCartOpen && isAuthenticated,
  });

  const upd = useMutation({
    mutationFn: ({ id, q }: { id: number; q: number }) => CartService.update(id, q),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
  const rem = useMutation({
    mutationFn: (productId: number) => CartService.remove(productId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["cart"] }); toast.success(t("common.success")); },
  });
  const clr = useMutation({
    mutationFn: () => CartService.clear(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });

  const items = cart?.items || [];
  const subtotal = items.reduce(
    (a, i) => a + (i.totalPrice ?? (i.unitPrice ?? i.product?.basePrice ?? 0) * (i.quantity || 1)),
    0
  );

  return (
    <>
      <div onClick={closeCart} className={`fixed inset-0 z-50 bg-black/50 transition-opacity ${isCartOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`} />
      <aside
        className={`fixed top-0 end-0 z-50 h-full w-full sm:max-w-md bg-background shadow-2xl flex flex-col transition-transform duration-300 ${skipTransition ? "transition-none" : ""}`}
        style={{ transform: isCartOpen ? "translateX(0)" : dir === "rtl" ? "translateX(-100%)" : "translateX(100%)" }}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-bold text-lg">{t("cart.title")}</h2>
          <button onClick={closeCart} className="h-9 w-9 grid place-items-center rounded-full hover:bg-muted"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {!isAuthenticated ? (
            <Empty title={t("cart.empty")} hint={t("cart.emptyHint")} />
          ) : isLoading ? (
            <p className="text-muted-foreground">{t("common.loading")}</p>
          ) : items.length === 0 ? (
            <Empty title={t("cart.empty")} hint={t("cart.emptyHint")} />
          ) : (
            <ul className="space-y-3">
              {items.map((it) => (
                <li key={it.id} className="flex gap-3 p-3 rounded-xl border bg-card">
                  <div className="h-16 w-16 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                    {it.product?.imageUrl && <img src={it.product.imageUrl} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{it.product ? pick(it.product, "name") : `#${it.productId}`}</p>
                    {it.variant && <p className="text-xs text-muted-foreground">{pick(it.variant, "name")}</p>}
                    {it.extras?.length ? (
                      <p className="text-xs text-muted-foreground">
                        {t("product.extras")}: {it.extras.map((e) => `${pick(e, "name")} (+${e.price})`).join(", ")}
                      </p>
                    ) : null}
                    {it.notes && <p className="text-xs text-muted-foreground">{t("product.notes")}: {it.notes}</p>}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <button onClick={() => upd.mutate({ id: it.id, q: Math.max(1, it.quantity - 1) })} className="h-7 w-7 grid place-items-center rounded-full border"><Minus className="h-3 w-3" /></button>
                        <span className="text-sm w-5 text-center">{it.quantity}</span>
                        <button onClick={() => upd.mutate({ id: it.id, q: it.quantity + 1 })} className="h-7 w-7 grid place-items-center rounded-full border"><Plus className="h-3 w-3" /></button>
                      </div>
                      <button onClick={() => rem.mutate(it.productId)} className="text-destructive hover:bg-destructive/10 h-7 w-7 grid place-items-center rounded-full"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <div className="text-sm font-bold">
                    {it.totalPrice ?? ((it.unitPrice ?? 0) * it.quantity)} {t("common.currency")}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length > 0 && (
          <div className="p-4 border-t space-y-3 bg-card">
            <div className="flex justify-between text-sm">
              <span>{t("cart.subtotal")}</span>
              <span className="font-bold">{subtotal} {t("common.currency")}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => clr.mutate()} className="flex-1 h-11 rounded-xl border font-medium">{t("cart.clear")}</button>
              <Link onClick={closeCart} to="/checkout" className="flex-1 h-11 rounded-xl bg-primary text-primary-foreground font-semibold grid place-items-center">{t("cart.checkout")}</Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
