import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AuthService } from "@/services";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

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
    message: "passwordsMismatch",
  });

function SignupPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
          <div className="relative">
            <input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              className="mt-1 w-full h-11 rounded-xl border bg-background px-4 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 end-0 px-3 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? t("common.hidePassword") : t("common.showPassword")}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-destructive mt-1">{errors.password.message}</p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium">{t("auth.confirm")}</label>
          <div className="relative">
            <input
              {...register("confirmPassword")}
              type={showConfirmPassword ? "text" : "password"}
              className="mt-1 w-full h-11 rounded-xl border bg-background px-4 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              className="absolute inset-y-0 end-0 px-3 text-muted-foreground hover:text-foreground"
              aria-label={showConfirmPassword ? t("common.hidePassword") : t("common.showPassword")}
            >
              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-destructive mt-1">
              {errors.confirmPassword.message === "passwordsMismatch"
                ? t("auth.passwordsMismatch")
                : errors.confirmPassword.message}
            </p>
          )}
          {(errors.password || errors.confirmPassword) && (
            <p className="text-xs text-muted-foreground mt-1">
              {t("auth.passwordRules")} {t("auth.passwordExample")}
            </p>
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
