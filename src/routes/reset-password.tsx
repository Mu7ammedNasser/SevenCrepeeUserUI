import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AuthService } from "@/services";
import { useTranslation } from "react-i18next";
import { AlertTriangle, Eye, EyeOff } from "lucide-react";
import { useMemo, useState } from "react";

type ResetPasswordSearch = {
  email?: string;
  token?: string;
};

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, unknown>): ResetPasswordSearch => ({
    email:
      typeof search.email === "string"
        ? search.email
        : typeof search.Email === "string"
          ? search.Email
          : undefined,
    token:
      typeof search.token === "string"
        ? search.token
        : typeof search.Token === "string"
          ? search.Token
          : undefined,
  }),
  head: () => ({ meta: [{ title: "Reset password — 7Crepee" }] }),
  component: ResetPage,
});

function extractApiError(err: any, fallback: string): string {
  const data = err?.response?.data;
  if (data?.errors && typeof data.errors === "object") {
    const firstList = Object.values(data.errors).find(
      (v): v is string[] => Array.isArray(v) && v.length > 0,
    );
    if (firstList?.[0]) return firstList[0];
  }
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }
  return fallback;
}

function ResetPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { email, token } = Route.useSearch();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const normalizedEmail = email?.trim() ?? "";
  const normalizedToken = token?.trim() ?? "";
  const hasValidLinkParams =
    Boolean(normalizedEmail && normalizedToken) &&
    z.string().email().safeParse(normalizedEmail).success;

  const schema = useMemo(
    () =>
      z
        .object({
          newPassword: z
            .string()
            .min(8, t("auth.passwordRulesReset"))
            .refine((v) => /[A-Z]/.test(v), t("auth.passwordRulesReset"))
            .refine((v) => /[a-z]/.test(v), t("auth.passwordRulesReset"))
            .refine((v) => /[0-9]/.test(v), t("auth.passwordRulesReset"))
            .refine((v) => /[^A-Za-z0-9]/.test(v), t("auth.passwordRulesReset")),
          confirmPassword: z.string().min(1, t("common.required")),
        })
        .refine((d) => d.newPassword === d.confirmPassword, {
          path: ["confirmPassword"],
          message: t("auth.passwordsMismatch"),
        }),
    [t],
  );

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const mut = useMutation({
    mutationFn: (d: FormValues) =>
      AuthService.reset({
        email: normalizedEmail,
        token: normalizedToken,
        newPassword: d.newPassword,
        confirmPassword: d.confirmPassword,
      }),
    onMutate: () => {
      setServerError(null);
    },
    onSuccess: () => {
      toast.success(t("auth.resetSuccess"));
      navigate({ to: "/login", replace: true });
    },
    onError: (err: any) => {
      const message = extractApiError(err, t("auth.resetError"));
      setServerError(message);
      toast.error(message);
    },
  });

  if (!hasValidLinkParams) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md text-center">
        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-destructive/10 text-destructive mx-auto mb-4">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{t("auth.invalidLinkTitle")}</h1>
        <p className="text-muted-foreground mb-6" role="alert">
          {t("auth.invalidLinkDesc")}
        </p>
        <div className="space-y-3">
          <Link
            to="/forget-password"
            className="w-full h-11 inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground font-semibold"
          >
            {t("auth.requestNewLink")}
          </Link>
          <p className="text-sm">
            <Link to="/login" className="text-primary">
              {t("auth.backToLogin")}
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h1 className="text-3xl font-bold mb-2">{t("auth.reset")}</h1>
      <p className="text-muted-foreground mb-6">{t("auth.resetSubtitle")}</p>
      <form onSubmit={handleSubmit((d) => mut.mutate(d))} className="space-y-4" noValidate>
        <div>
          <label htmlFor="reset-new-password" className="text-sm font-medium">
            {t("auth.newPassword")}
          </label>
          <div className="relative">
            <input
              id="reset-new-password"
              {...register("newPassword")}
              type={showNewPassword ? "text" : "password"}
              autoComplete="new-password"
              enterKeyHint="next"
              required
              aria-invalid={Boolean(errors.newPassword)}
              aria-describedby={
                errors.newPassword
                  ? "reset-new-password-error reset-new-password-rules"
                  : "reset-new-password-rules"
              }
              className="mt-1 w-full h-11 rounded-xl border bg-background px-4 pe-11"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((v) => !v)}
              aria-pressed={showNewPassword}
              className="absolute inset-y-0 end-0 px-3 text-muted-foreground hover:text-foreground"
              aria-label={showNewPassword ? t("common.hidePassword") : t("common.showPassword")}
            >
              {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.newPassword && (
            <p id="reset-new-password-error" className="text-xs text-destructive mt-1" role="alert">
              {errors.newPassword.message}
            </p>
          )}
          <p id="reset-new-password-rules" className="text-xs text-muted-foreground mt-1">
            {t("auth.passwordRulesReset")} {t("auth.passwordExample")}
          </p>
        </div>

        <div>
          <label htmlFor="reset-confirm-password" className="text-sm font-medium">
            {t("auth.confirmPassword")}
          </label>
          <div className="relative">
            <input
              id="reset-confirm-password"
              {...register("confirmPassword")}
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              enterKeyHint="done"
              required
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? "reset-confirm-password-error" : undefined}
              className="mt-1 w-full h-11 rounded-xl border bg-background px-4 pe-11"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              aria-pressed={showConfirmPassword}
              className="absolute inset-y-0 end-0 px-3 text-muted-foreground hover:text-foreground"
              aria-label={showConfirmPassword ? t("common.hidePassword") : t("common.showPassword")}
            >
              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p
              id="reset-confirm-password-error"
              className="text-xs text-destructive mt-1"
              role="alert"
            >
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {serverError && (
          <div
            className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive space-y-2"
            role="alert"
          >
            <p>{serverError}</p>
            <Link to="/forget-password" className="inline-block underline font-medium">
              {t("auth.requestNewLink")}
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={mut.isPending}
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-60"
        >
          {mut.isPending ? t("common.loading") : t("auth.reset")}
        </button>

        <p className="text-sm text-center">
          <Link to="/login" className="text-primary">
            {t("auth.backToLogin")}
          </Link>
        </p>
      </form>
    </div>
  );
}
