import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AuthService } from "@/services";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

const searchSchema = z
  .object({
    Email: z.string().email().optional(),
    email: z.string().email().optional(),
    code: z.string().optional(),
  })
  .catch({});

export const Route = createFileRoute("/change-password")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Change password — 7Crepee" }] }),
  component: ChangePasswordPage,
});

const schema = z.object({
  email: z.string().email(),
  code: z.string().min(1),
  newPassword: z.string().min(6),
});

function ChangePasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const emailFromSearch = search.Email ?? search.email ?? "";
  const codeFromSearch = search.code ?? "";
  const hasResetParams = Boolean(emailFromSearch && codeFromSearch);
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: emailFromSearch, code: codeFromSearch, newPassword: "" },
  });
  const mut = useMutation({
    mutationFn: AuthService.reset,
    onSuccess: () => {
      toast.success(t("common.success"));
      navigate({ to: "/login" });
    },
    onError: () => toast.error(t("common.error")),
  });

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h1 className="text-3xl font-bold mb-6">{t("auth.reset")}</h1>
      <form onSubmit={handleSubmit((d) => mut.mutate(d))} className="space-y-4">
        <input {...register("email")} type="hidden" />
        <input {...register("code")} type="hidden" />
        <div>
          <label className="text-sm font-medium">{t("auth.newPassword")}</label>
          <div className="relative">
            <input
              {...register("newPassword")}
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
          {errors.newPassword && (
            <p className="text-xs text-destructive mt-1">{errors.newPassword.message}</p>
          )}
          {errors.newPassword && (
            <p className="text-xs text-muted-foreground mt-1">
              {t("auth.passwordRules")} {t("auth.passwordExample")}
            </p>
          )}
        </div>
        {!hasResetParams && (
          <p className="text-xs text-destructive">
            Missing reset token. Please request a new reset link.
          </p>
        )}
        <button
          disabled={mut.isPending || !hasResetParams}
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold"
        >
          {mut.isPending ? t("common.loading") : t("auth.reset")}
        </button>
      </form>
    </div>
  );
}
