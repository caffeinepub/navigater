import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LiveClock } from "../components/LiveClock";
import { ProgressStepper } from "../components/ProgressStepper";
import { useTriage } from "../context/TriageContext";
import { t } from "../translations";

const LANGUAGES = [
  { code: "en", flag: "🇬🇧", label: "English" },
  { code: "fr", flag: "🇫🇷", label: "Français" },
  { code: "es", flag: "🇪🇸", label: "Español" },
  { code: "ar", flag: "🇸🇦", label: "العربية" },
  { code: "hi", flag: "🇮🇳", label: "हिंदी" },
  { code: "pa", flag: "🇮🇳", label: "ਪੰਜਾਬੀ" },
  { code: "zh", flag: "🇨🇳", label: "中文" },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { state, setLanguage, setIsGuest } = useTriage();
  const lang = state.language;
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);

  const handleGuest = () => {
    setIsGuest(true);
    navigate("/basic-info");
  };

  const handleLogin = () => {
    setIsGuest(false);
    navigate("/basic-info");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={1} />

      {/* Hero Header */}
      <div className="flex flex-col items-center pt-8 pb-6 px-6">
        {/* Logo */}
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-xl">
            <span className="text-white text-5xl font-black">+</span>
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-emerald-400 border-2 border-white flex items-center justify-center">
            <span className="text-white text-sm">✓</span>
          </div>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">
          <span className="text-foreground">navigat</span>
          <span className="text-primary">ER</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1 text-center max-w-xs">
          {t(lang, "app_tagline")}
        </p>
        <LiveClock className="mt-3" />
      </div>

      <div className="flex-1 px-5 pb-10 max-w-xl mx-auto w-full">
        {/* About navigatER Card */}
        <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-xl">🏥</span>
            </div>
            <h2 className="text-lg font-bold text-foreground">
              {t(lang, "about_title")}
            </h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            {t(lang, "about_text")}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <div className="flex flex-col items-center text-center bg-primary/5 rounded-xl p-3 gap-1">
              <span className="text-2xl">🏥</span>
              <span className="text-xs font-semibold text-foreground leading-tight">
                {t(lang, "about_step1")}
              </span>
            </div>
            <div className="flex flex-col items-center text-center bg-primary/5 rounded-xl p-3 gap-1">
              <span className="text-2xl">📍</span>
              <span className="text-xs font-semibold text-foreground leading-tight">
                {t(lang, "about_step2")}
              </span>
            </div>
            <div className="flex flex-col items-center text-center bg-primary/5 rounded-xl p-3 gap-1">
              <span className="text-2xl">🔒</span>
              <span className="text-xs font-semibold text-foreground leading-tight">
                {t(lang, "about_step3")}
              </span>
            </div>
          </div>
        </div>

        {/* ER Wait Times — links to edwaittimes.ca for real-time data */}
        <div className="bg-card rounded-2xl shadow-card border border-border/50 p-5 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-xl">🏥</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-foreground">
                  {t(lang, "er_wait_live_title")}
                </h2>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                  <span className="text-xs text-emerald-700 font-semibold">
                    Live
                  </span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t(lang, "er_wait_live_sub")}
              </p>
            </div>
          </div>

          <a
            href="https://www.edwaittimes.ca/"
            target="_blank"
            rel="noopener noreferrer"
            data-ocid="landing.er_wait.button"
            className="flex items-center justify-center gap-2 w-full h-12 bg-primary text-primary-foreground font-bold rounded-xl text-sm shadow-sm hover:bg-primary/90 transition-all active:scale-95"
          >
            <span>{t(lang, "er_wait_live_btn")}</span>
            <span className="text-base">→</span>
          </a>

          <p className="text-xs text-center text-muted-foreground mt-3">
            Powered by{" "}
            <a
              href="https://www.edwaittimes.ca/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary transition-colors"
            >
              edwaittimes.ca
            </a>{" "}
            — Ontario ER wait times
          </p>
        </div>

        {!disclaimerAccepted ? (
          /* Disclaimer Card */
          <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 mb-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                <span className="text-xl">📋</span>
              </div>
              <h2 className="text-xl font-bold text-foreground">
                {t(lang, "disclaimer_title")}
              </h2>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
              <p className="text-sm text-foreground/80 leading-relaxed">
                {t(lang, "disclaimer_text")}
              </p>
            </div>
            <button
              type="button"
              data-ocid="landing.disclaimer.button"
              onClick={() => setDisclaimerAccepted(true)}
              className="w-full h-14 bg-primary text-primary-foreground font-bold rounded-full text-base shadow-md hover:bg-primary/90 transition-all active:scale-95"
            >
              {t(lang, "disclaimer_agree")}
            </button>
          </div>
        ) : (
          /* Language + Auth */
          <>
            <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 mb-4">
              <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4 text-center">
                {t(lang, "select_language")}
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {LANGUAGES.map((l) => (
                  <button
                    type="button"
                    key={l.code}
                    data-ocid="landing.lang.button"
                    onClick={() => setLanguage(l.code)}
                    className={`h-12 rounded-xl font-medium text-sm flex items-center justify-center gap-2 border transition-all active:scale-95 ${
                      state.language === l.code
                        ? "bg-primary border-primary text-primary-foreground shadow-md"
                        : "bg-secondary border-border text-foreground hover:border-primary/50 hover:bg-accent"
                    }`}
                  >
                    <span>{l.flag}</span>
                    <span>{l.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                data-ocid="landing.guest.button"
                onClick={handleGuest}
                className="w-full h-14 bg-primary text-primary-foreground font-bold rounded-full text-base shadow-md hover:bg-primary/90 transition-all active:scale-95"
              >
                {t(lang, "guest_mode")}
              </button>
              <button
                type="button"
                data-ocid="landing.login.button"
                onClick={handleLogin}
                className="w-full h-14 bg-foreground text-background font-bold rounded-full text-base shadow-md hover:bg-foreground/90 transition-all active:scale-95"
              >
                {t(lang, "login_signup")}
              </button>
            </div>

            <p className="text-center text-xs text-muted-foreground mt-6">
              © {new Date().getFullYear()}. Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                className="underline hover:text-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                caffeine.ai
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
