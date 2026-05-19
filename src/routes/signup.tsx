import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AuthService } from "@/services";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — 7Crepee" }] }),
  component: SignupPage,
});

const schema = z
  .object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  });

function SignupPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const mut = useMutation({
    mutationFn: AuthService.register,
    onSuccess: () => {
      toast.success(t("auth.emailSent"));
      navigate({ to: "/login" });
    },
    onError: () => toast.error(t("common.error")),
  });

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h1 className="text-3xl font-bold mb-6">{t("auth.signup")}</h1>
      <form onSubmit={handleSubmit((d) => mut.mutate(d))} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">{t("auth.firstName")}</label>
            <input
              {...register("firstName")}
              className="mt-1 w-full h-11 rounded-xl border bg-background px-4"
            />
            {errors.firstName && (
              <p className="text-xs text-destructive mt-1">{errors.firstName.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium">{t("auth.lastName")}</label>
            <input
              {...register("lastName")}
              className="mt-1 w-full h-11 rounded-xl border bg-background px-4"
            />
            {errors.lastName && (
              <p className="text-xs text-destructive mt-1">{errors.lastName.message}</p>
            )}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">{t("auth.email")}</label>
          <input
            {...register("email")}
            type="email"
            className="mt-1 w-full h-11 rounded-xl border bg-background px-4"
          />
          {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">{t("auth.password")}</label>
          <input
            {...register("password")}
            type="password"
            className="mt-1 w-full h-11 rounded-xl border bg-background px-4"
          />
          {errors.password && (
            <p className="text-xs text-destructive mt-1">{errors.password.message}</p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium">{t("auth.confirm")}</label>
          <input
            {...register("confirmPassword")}
            type="password"
            className="mt-1 w-full h-11 rounded-xl border bg-background px-4"
          />
          {errors.confirmPassword && (
            <p className="text-xs text-destructive mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>
        <button
          disabled={mut.isPending}
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-60"
        >
          {mut.isPending ? t("common.loading") : t("auth.signup")}
        </button>
        <p className="text-sm text-center">
          {t("auth.hasAccount")}{" "}
          <Link to="/login" className="text-primary font-semibold">
            {t("auth.login")}
          </Link>
        </p>
      </form>
    </div>
  );
}
