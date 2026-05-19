import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AuthService } from "@/services";
import { useAuth } from "@/features/auth/store";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login — 7Crepee" }] }),
  component: LoginPage,
});

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useAuth((s) => s.login);
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const mut = useMutation({
    mutationFn: (data: z.infer<typeof schema>) => AuthService.login(data.email, data.password),
    onSuccess: (data: any) => {
      const token = data?.token || data?.accessToken || data?.data?.token;
      if (!token) {
        toast.error(t("common.error"));
        return;
      }
      login(token, {
        email: data?.email || data?.user?.email || "",
        firstName: data?.firstName,
        lastName: data?.lastName,
      });
      toast.success(t("common.success"));
      navigate({ to: "/" });
    },
    onError: () => toast.error(t("common.error")),
  });

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h1 className="text-3xl font-bold mb-2">{t("auth.login")}</h1>
      <p className="text-muted-foreground mb-6">{t("brand")}</p>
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
        <button
          disabled={mut.isPending}
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-60"
        >
          {mut.isPending ? t("common.loading") : t("auth.login")}
        </button>
        <div className="flex justify-between text-sm">
          <Link to="/forget-password" className="text-primary">
            {t("auth.forgot")}
          </Link>
          <Link to="/signup" className="text-primary">
            {t("auth.noAccount")}
          </Link>
        </div>
      </form>
    </div>
  );
}
