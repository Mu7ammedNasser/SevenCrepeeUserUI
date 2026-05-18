import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { X, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { CartService, ExtrasService, ProductService } from "@/services";
import { useUI } from "@/features/cart/store";
import { useAuth } from "@/features/auth/store";
import { useLocalized } from "@/shared/hooks/useLocalized";

export function ProductModal() {
  const { isProductModalOpen, activeProductId, closeProduct } = useUI();
  const { t, pick } = useLocalized();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const qc = useQueryClient();

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", activeProductId],
    queryFn: () => ProductService.get(activeProductId!),
    enabled: !!activeProductId && isProductModalOpen,
  });
  const { data: allExtras } = useQuery({
    queryKey: ["extras"],
    queryFn: ExtrasService.list,
    enabled: isProductModalOpen,
  });

  const [variantId, setVariantId] = useState<number | null>(null);
  const [extraIds, setExtraIds] = useState<number[]>([]);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (product) {
      setVariantId(product.variants?.[0]?.id ?? null);
      setExtraIds([]);
      setQty(1);
      setNotes("");
    }
  }, [product]);

  const extras = product?.extras?.length ? product.extras : allExtras || [];

  const total = useMemo(() => {
    if (!product) return 0;
    const base = product.hasVariants
      ? product.variants?.find((v) => v.id === variantId)?.price ?? product.basePrice
      : product.basePrice;
    const extraSum = extras.filter((e) => extraIds.includes(e.id)).reduce((a, e) => a + e.price, 0);
    return (base + extraSum) * qty;
  }, [product, variantId, extraIds, qty, extras]);

  const addMut = useMutation({
    mutationFn: () =>
      CartService.add({
        productId: product!.id,
        variantId,
        quantity: qty,
        extraIds,
        notes: notes || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      toast.success(t("common.success"));
      closeProduct();
      useUI.getState().openCart();
    },
    onError: () => toast.error(t("common.error")),
  });

  const onAdd = () => {
    if (!isAuthenticated) {
      closeProduct();
      navigate({ to: "/login" });
      return;
    }
    addMut.mutate();
  };

  if (!isProductModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4" onClick={closeProduct}>
      <div className="bg-background w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in slide-in-from-bottom" onClick={(e) => e.stopPropagation()}>
        <div className="relative">
          {product?.imageUrl ? (
            <img src={product.imageUrl} alt="" className="w-full h-48 object-cover" />
          ) : (
            <div className="w-full h-48 bg-brand-gradient" />
          )}
          <button onClick={closeProduct} className="absolute top-3 end-3 h-9 w-9 grid place-items-center rounded-full bg-background/90"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {isLoading || !product ? (
            <p className="text-muted-foreground">{t("common.loading")}</p>
          ) : (
            <>
              <div>
                <h2 className="text-xl font-bold">{pick(product, "name")}</h2>
                <p className="text-sm text-muted-foreground mt-1">{pick(product, "description")}</p>
              </div>
              {product.hasVariants && product.variants?.length ? (
                <div>
                  <p className="text-sm font-semibold mb-2">{t("product.variant")}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {product.variants.map((v) => (
                      <label key={v.id} className={`p-3 rounded-lg border text-sm flex items-center justify-between cursor-pointer ${variantId === v.id ? "border-primary bg-primary/5" : ""}`}>
                        <span className="flex items-center gap-2">
                          <input type="radio" name="variant" checked={variantId === v.id} onChange={() => setVariantId(v.id)} />
                          <span>{pick(v, "name")}</span>
                        </span>
                        <span className="font-semibold">{v.price}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}
              {extras.length ? (
                <div>
                  <p className="text-sm font-semibold mb-2">{t("product.extras")}</p>
                  <div className="space-y-2">
                    {extras.map((e) => (
                      <label key={e.id} className="flex items-center gap-3 p-2 rounded-lg border cursor-pointer">
                        <input type="checkbox" checked={extraIds.includes(e.id)} onChange={(ev) => setExtraIds(ev.target.checked ? [...extraIds, e.id] : extraIds.filter((x) => x !== e.id))} />
                        <span className="flex-1 text-sm">{pick(e, "name")}</span>
                        <span className="text-sm font-semibold">+{e.price}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}
              <div>
                <p className="text-sm font-semibold mb-2">{t("product.notes")}</p>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{t("product.quantity")}</p>
                <div className="flex items-center gap-3">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="h-8 w-8 grid place-items-center rounded-full border"><Minus className="h-4 w-4" /></button>
                  <span className="w-6 text-center font-semibold">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="h-8 w-8 grid place-items-center rounded-full border"><Plus className="h-4 w-4" /></button>
                </div>
              </div>
            </>
          )}
        </div>
        <div className="p-4 border-t flex items-center justify-between gap-3 bg-card">
          <div>
            <p className="text-xs text-muted-foreground">{t("product.total")}</p>
            <p className="text-lg font-bold">{total} {t("common.currency")}</p>
          </div>
          <button disabled={!product || addMut.isPending} onClick={onAdd} className="flex-1 h-11 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-60">
            {addMut.isPending ? t("common.loading") : t("product.add")}
          </button>
        </div>
      </div>
    </div>
  );
}
