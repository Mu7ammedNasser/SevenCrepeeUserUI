import type { Product } from "@/types";
import { useLocalized } from "@/shared/hooks/useLocalized";
import { useUI } from "@/features/cart/store";
import { Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export function ProductCard({ product }: { product: Product }) {
  const { t, pick } = useLocalized();
  const openProduct = useUI((s) => s.openProduct);
  const variants = product.variants ?? product.variantDtos ?? [];
  const hasVariantPrices = product.hasVariants && variants.length > 0;
  const [variantId, setVariantId] = useState<number | null>(null);

  useEffect(() => {
    if (hasVariantPrices) {
      setVariantId(variants[0]?.id ?? null);
    } else {
      setVariantId(null);
    }
  }, [hasVariantPrices, variants]);

  const selectedVariant = useMemo(
    () => variants.find((v) => v.id === variantId),
    [variants, variantId]
  );

  return (
    <div className="group rounded-2xl border bg-card overflow-hidden flex flex-col transition hover:shadow-lg hover:-translate-y-0.5">
      <div className="aspect-[4/3] bg-muted overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={pick(product, "name")}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full bg-brand-gradient" />
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-semibold line-clamp-1">{pick(product, "name")}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1 flex-1">
          {pick(product, "description")}
        </p>
        {hasVariantPrices && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {variants.map((v) => (
              <label key={v.id} className={`p-2 rounded-lg border text-xs flex items-center justify-between cursor-pointer ${variantId === v.id ? "border-primary bg-primary/5" : ""}`}>
                <span className="flex items-center gap-2 min-w-0">
                  <input type="radio" name={`variant-${product.id}`} checked={variantId === v.id} onChange={() => setVariantId(v.id)} />
                  <span className="truncate">{pick(v, "name")}</span>
                </span>
                <span className="font-semibold">{v.price}</span>
              </label>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between mt-3">
          <div className="text-primary font-bold">
            {hasVariantPrices ? (
              <>
                {selectedVariant?.price ?? product.basePrice} <span className="text-xs">{t("common.currency")}</span>
              </>
            ) : (
              <>
                {product.basePrice} <span className="text-xs">{t("common.currency")}</span>
              </>
            )}
          </div>
          <button
            onClick={() => openProduct(product.id)}
            className="h-9 px-3 rounded-lg bg-primary text-primary-foreground text-sm font-medium inline-flex items-center gap-1 hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> {t("product.add")}
          </button>
        </div>
      </div>
    </div>
  );
}
