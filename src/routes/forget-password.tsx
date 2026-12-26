import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AuthService } from "@/services";
import { useTranslation } from "react-i18next";
import { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/forget-password")({
  head: () => ({ meta: [{ title: "Forgot password — 7Crepee" }] }),
  component: ForgetPage,
});

function ForgetPage() {
  const { t } = useTranslation();
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().trim().email(t("auth.invalidEmail")),
      }),
    [t],
  );

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const mut = useMutation({
    mutationFn: (d: FormValues) => AuthService.forget(d.email),
    onSuccess: (_data, variables) => {
      setSubmittedEmail(variables.email);
      toast.success(t("auth.resetEmailSent"));
    },
    onError: (err: any) => {
      const apiMessage = err?.response?.data?.message;
      toast.error(typeof apiMessage === "string" && apiMessage ? apiMessage : t("common.error"));
    },
  });

  if (submittedEmail) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md text-center">
        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary mx-auto mb-4">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{t("auth.checkEmailTitle")}</h1>
        <p className="text-muted-foreground mb-2" role="status">
          {t("auth.resetEmailSent")}
        </p>
        <p className="text-sm font-medium mb-6 break-all">{submittedEmail}</p>
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              setSubmittedEmail(null);
              reset();
            }}
            className="w-full h-11 rounded-xl border bg-background font-semibold"
          >
            {t("auth.tryAnotherEmail")}
          </button>
          <p className="text-sm">
            <Link to="/login" className="text-primary font-semibold">
              {t("auth.backToLogin")}
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h1 className="text-3xl font-bold mb-2">{t("auth.forgotTitle")}</h1>
      <p className="text-muted-foreground mb-6">{t("auth.forgotSubtitle")}</p>
      <form onSubmit={handleSubmit((d) => mut.mutate(d))} className="space-y-4" noValidate>
        <div>
          <label htmlFor="forgot-email" className="text-sm font-medium">
            {t("auth.email")}
          </label>
          <input
            id="forgot-email"
            {...register("email")}
            type="email"
            autoComplete="email"
            spellCheck={false}
            autoCapitalize="none"
            enterKeyHint="send"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "forgot-email-error" : undefined}
            className="mt-1 w-full h-11 rounded-xl border bg-background px-4"
          />
          {errors.email && (
            <p id="forgot-email-error" className="text-xs text-destructive mt-1" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={mut.isPending}
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-60"
        >
          {mut.isPending ? t("common.loading") : t("auth.sendLink")}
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
