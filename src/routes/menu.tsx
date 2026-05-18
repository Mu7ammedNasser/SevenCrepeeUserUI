import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CategoryService, ProductService } from "@/services";
import { useLocalized } from "@/shared/hooks/useLocalized";
import { ProductCard } from "@/features/products/ProductCard";
import { ProductCardSkeleton } from "@/shared/components/Skeleton";
import { Empty } from "@/shared/components/Empty";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Menu — Crepee Seven" },
      { name: "description", content: "Explore our full menu of crispy, golden crepes." },
    ],
  }),
  component: MenuPage,
});

function MenuPage() {
  const { t, pick } = useLocalized();
  const [catId, setCatId] = useState<number | null>(null);
  const [q, setQ] = useState("");

  const cats = useQuery({ queryKey: ["categories"], queryFn: CategoryService.list });
  const prods = useQuery({ queryKey: ["products"], queryFn: ProductService.active });

  const list = (prods.data || []).filter((p) => {
    if (catId && p.categoryId !== catId) return false;
    if (
      q &&
      !`${pick(p, "name")} ${pick(p, "description")}`.toLowerCase().includes(q.toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl md:text-4xl font-bold mb-6">{t("sections.menu")}</h1>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t("common.search")}
        className="w-full md:max-w-sm h-11 rounded-xl border bg-background px-4 mb-5"
      />
      <div className="flex gap-2 overflow-x-auto pb-3 mb-6 -mx-4 px-4">
        <button
          onClick={() => setCatId(null)}
          className={`px-4 h-9 rounded-full border text-base whitespace-nowrap flex-shrink-0 ${catId === null ? "bg-primary text-primary-foreground border-primary" : ""}`}
        >
          All
        </button>
        {(cats.data || []).map((c) => (
          <button
            key={c.id}
            onClick={() => setCatId(c.id)}
            className={`px-4 h-9 rounded-full border text-base whitespace-nowrap flex-shrink-0 ${catId === c.id ? "bg-primary text-primary-foreground border-primary" : ""}`}
          >
            {pick(c, "name")}
          </button>
        ))}
      </div>
      {prods.isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : list.length === 0 ? (
        <Empty title={t("empty.products")} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
