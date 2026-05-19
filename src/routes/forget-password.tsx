import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AuthService } from "@/services";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/forget-password")({
  head: () => ({ meta: [{ title: "Forgot password — Crepee Seven" }] }),
  component: ForgetPage,
});

const schema = z.object({ email: z.string().email() });

function ForgetPage() {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  const mut = useMutation({
    mutationFn: (d: z.infer<typeof schema>) => AuthService.forget(d.email),
    onSuccess: () => toast.success(t("auth.emailSent")),
    onError: () => toast.error(t("common.error")),
  });

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h1 className="text-3xl font-bold mb-6">{t("auth.reset")}</h1>
      <form onSubmit={handleSubmit((d) => mut.mutate(d))} className="space-y-4">
        <div>
          <label className="text-sm font-medium">{t("auth.email")}</label>
          <input
            {...register("email")}
            type="email"
            className="mt-1 w-full h-11 rounded-xl border bg-background px-4"
          />
          {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
        </div>
        <button
          disabled={mut.isPending}
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold"
        >
          {mut.isPending ? t("common.loading") : t("auth.sendLink")}
        </button>
        <p className="text-sm text-center">
          <Link to="/change-password" className="text-primary">
            {t("auth.reset")} →
          </Link>
        </p>
      </form>
    </div>
  );
}
