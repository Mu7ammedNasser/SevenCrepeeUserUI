import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CategoryService, ProductService } from "@/services";
import { useLocalized } from "@/shared/hooks/useLocalized";
import { ProductCard } from "@/features/products/ProductCard";
import { ProductCardSkeleton } from "@/shared/components/Skeleton";
import { Empty } from "@/shared/components/Empty";
import { Logo } from "@/shared/components/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Crepee Seven — Crispy crepes, golden moments" },
      {
        name: "description",
        content: "Order fresh hand-crafted crepes online. Browse our menu and get them delivered.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { t, pick } = useLocalized();
  const [catId, setCatId] = useState<number | null>(null);

  const cats = useQuery({ queryKey: ["categories"], queryFn: CategoryService.list });
  const prods = useQuery({ queryKey: ["products"], queryFn: ProductService.active });

  const list = (prods.data || []).filter((p) => !catId || p.categoryId === catId);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-accent/20">
        <div className="container mx-auto px-4 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide">
              ★ {t("tagline")}
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05]">
              {t("hero.title")}
            </h1>
            <p className="text-lg text-muted-foreground max-w-md">{t("hero.subtitle")}</p>
            <div className="flex gap-3">
              <Link
                to="/menu"
                className="px-6 h-12 rounded-xl bg-primary text-primary-foreground font-semibold inline-flex items-center hover:opacity-90 transition"
              >
                {t("hero.cta")}
              </Link>
              <Link
                to="/menu"
                className="px-6 h-12 rounded-xl border-2 border-primary/20 font-semibold inline-flex items-center hover:bg-muted transition"
              >
                {t("hero.browse")}
              </Link>
            </div>
          </div>
          <div className="relative flex justify-center">
            <div className="absolute inset-0 bg-primary/30 blur-3xl rounded-full" />
            <Logo className="relative h-64 w-64 md:h-80 md:w-80 shadow-2xl" />
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <h2 className="text-2xl md:text-3xl font-bold mb-6">{t("sections.categories")}</h2>
        {cats.isLoading ? (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-28 w-32 rounded-2xl bg-muted animate-pulse flex-shrink-0" />
            ))}
          </div>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x">
            <button
              onClick={() => setCatId(null)}
              className={`px-4 h-9 rounded-full border-2 grid place-items-center text-base font-semibold snap-start transition whitespace-nowrap flex-shrink-0 ${catId === null ? "border-primary bg-primary/5" : ""}`}
            >
              All
            </button>
            {(cats.data || []).map((c) => (
              <button
                key={c.id}
                onClick={() => setCatId(c.id)}
                className={`px-4 h-9 rounded-full border-2 overflow-hidden relative snap-start transition whitespace-nowrap flex-shrink-0 ${catId === c.id ? "border-primary bg-primary/5" : ""}`}
              >
                <span className="relative font-semibold text-base text-center">
                  {pick(c, "name")}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="container mx-auto px-4 py-8 pb-20">
        <h2 className="text-2xl md:text-3xl font-bold mb-6">{t("sections.menu")}</h2>
        {prods.isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : prods.isError ? (
          <Empty title={t("common.error")} hint={t("common.retry")} />
        ) : list.length === 0 ? (
          <Empty title={t("empty.products")} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {list.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
