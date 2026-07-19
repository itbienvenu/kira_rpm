import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api-client";
import { fetchMe, login } from "@/services/auth-service";
import { useAuthStore } from "@/store/auth-store";

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const accessToken = useAuthStore((s) => s.accessToken);
  const setSession = useAuthStore((s) => s.setSession);
  const setProfile = useAuthStore((s) => s.setProfile);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (accessToken) {
    return <Navigate to="/overview" replace />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const tokens = await login(email.trim(), password);
      if (tokens.role !== "DOCTOR" && tokens.role !== "ADMIN") {
        clearSession();
        setError(t("login.forbiddenRole"));
        return;
      }
      setSession({
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        role: tokens.role,
        userId: tokens.user_id,
      });
      const me = await fetchMe();
      setProfile(me.full_name);
      navigate("/overview", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, t("common.error")));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 bg-[linear-gradient(160deg,#074f4f_0%,#0b6b6b_45%,#1a8f8f_100%)] lg:block" />
      <div className="relative mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-12 md:px-10">
          <p className="animate-enter text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-brand)]">
            {t("login.brandLine")}
          </p>
          <h1 className="animate-enter mt-4 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-[var(--color-ink)] md:text-5xl">
            {t("app.name")}
          </h1>
          <p className="animate-enter-delay mt-3 max-w-md text-lg text-[var(--color-muted)]">
            {t("login.subtitle")}
          </p>

          <form
            onSubmit={onSubmit}
            className="animate-enter-delay mt-10 max-w-md space-y-4 rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-sm"
            noValidate
          >
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
              {t("login.title")}
            </h2>
            <div>
              <Label htmlFor="email">{t("login.email")}</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="password">{t("login.password")}</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error ? (
              <p className="text-sm text-[var(--color-danger)]" role="alert">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? t("login.submitting") : t("login.submit")}
            </Button>
            <p className="text-xs text-[var(--color-muted)]">{t("login.hint")}</p>
          </form>
        </div>
        <div className="relative hidden items-end p-12 text-white lg:flex">
          <div className="animate-enter max-w-sm">
            <p className="font-[family-name:var(--font-display)] text-3xl font-semibold leading-tight">
              Prescribe. Monitor. Recover at home.
            </p>
            <p className="mt-4 text-white/80">
              Edge AI keeps video on the patient device. Clinicians see ROM trends and protocol
              adherence — never raw footage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
