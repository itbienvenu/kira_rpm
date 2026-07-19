import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

export function AppShell() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const clearSession = useAuthStore((s) => s.clearSession);
  const fullName = useAuthStore((s) => s.fullName);
  const role = useAuthStore((s) => s.role);

  function signOut() {
    clearSession();
    navigate("/login", { replace: true });
  }

  function setLang(lang: string) {
    void i18n.changeLanguage(lang);
    localStorage.setItem("kira-lang", lang);
  }

  const links = [
    { to: "/overview", label: t("nav.overview") },
    { to: "/patients", label: t("nav.patients") },
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-[var(--color-line)] bg-[var(--color-panel)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <div className="flex items-center gap-8">
            <div>
              <Link
                to="/overview"
                className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[var(--color-brand-strong)]"
              >
                {t("app.name")}
              </Link>
              <p className="text-xs text-[var(--color-muted)]">{t("app.tagline")}</p>
            </div>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              {links.map((link) => {
                const active = location.pathname.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-[var(--color-brand-soft)] text-[var(--color-brand-strong)]"
                        : "text-[var(--color-muted)] hover:bg-black/5 hover:text-[var(--color-ink)]",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="lang">
              {t("app.language")}
            </label>
            <select
              id="lang"
              className="h-9 rounded-md border border-[var(--color-line)] bg-white px-2 text-sm"
              value={i18n.language.startsWith("fr") ? "fr" : "en"}
              onChange={(e) => setLang(e.target.value)}
            >
              <option value="en">EN</option>
              <option value="fr">FR</option>
            </select>
            <div className="hidden text-right sm:block">
              {fullName ? <p className="text-sm font-medium">{fullName}</p> : null}
              {role ? <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">{role}</p> : null}
            </div>
            <Button variant="secondary" size="sm" onClick={signOut}>
              {t("nav.signOut")}
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-6">
        <Outlet />
      </main>
    </div>
  );
}
