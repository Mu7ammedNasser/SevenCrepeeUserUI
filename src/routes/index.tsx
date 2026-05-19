import { createFileRoute, Link } from "@tanstack/react-router";
import { useLocalized } from "@/shared/hooks/useLocalized";
import { Logo } from "@/shared/components/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "7Crepee — Crispy crepes, golden moments" },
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

  return (
    <section className="relative h-screen overflow-hidden bg-gradient-to-br from-background via-background to-accent/20">
      <div className="container mx-auto px-4 h-full grid md:grid-cols-2 gap-10 items-center">
        <div className="space-y-6">
          <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide">
            ★ {t("tagline")}
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05]">{t("hero.title")}</h1>
          <p className="text-lg text-muted-foreground max-w-md">{t("hero.subtitle")}</p>
        </div>
        <div className="relative flex justify-center">
          <div className="absolute inset-0 bg-primary/30 blur-3xl rounded-full" />
          <Logo className="relative h-64 w-64 md:h-80 md:w-80 shadow-2xl" />
        </div>
      </div>
    </section>
  );
}
