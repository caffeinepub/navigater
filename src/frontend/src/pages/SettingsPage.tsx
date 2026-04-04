import { useNavigate } from "react-router-dom";
import { ProgressStepper } from "../components/ProgressStepper";
import { type FontSize, useTriage } from "../context/TriageContext";
import { t } from "../translations";

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      className="w-5 h-5"
    >
      <title>Selected</title>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function ArrowLeftIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      className="w-5 h-5"
    >
      <title>Back</title>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 12H5M5 12l7 7M5 12l7-7"
      />
    </svg>
  );
}

const FONT_OPTIONS: {
  key: FontSize;
  label: string;
  preview: string;
  sizeClass: string;
}[] = [
  { key: "normal", label: "Normal", preview: "Aa", sizeClass: "text-base" },
  { key: "large", label: "Large", preview: "Aa", sizeClass: "text-xl" },
  { key: "xlarge", label: "Extra Large", preview: "Aa", sizeClass: "text-3xl" },
];

export function SettingsPage() {
  const navigate = useNavigate();
  const { state, setFontSize, setLanguage } = useTriage();
  const lang = state.language;

  const LANGUAGES = [
    { code: "en", flag: "🇬🇧", label: "English" },
    { code: "fr", flag: "🇫🇷", label: "Français" },
    { code: "es", flag: "🇪🇸", label: "Español" },
    { code: "ar", flag: "🇸🇦", label: "العربية" },
    { code: "hi", flag: "🇮🇳", label: "हिंदी" },
    { code: "pa", flag: "🇮🇳", label: "ਪੰਜਾਬੀ" },
    { code: "zh", flag: "🇨🇳", label: "中文" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={1} />
      <div className="px-5 pb-10 max-w-xl mx-auto w-full">
        {/* Header */}
        <div className="flex items-center gap-3 mt-6 mb-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground transition-all"
            aria-label="Go back"
          >
            <ArrowLeftIcon />
          </button>
          <h1 className="text-2xl font-extrabold text-foreground">Settings</h1>
        </div>

        {/* Font Size */}
        <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 mb-5">
          <h2 className="text-lg font-bold text-foreground mb-1">Text Size</h2>
          <p className="text-sm text-muted-foreground mb-5">
            Choose a text size that is comfortable for you.
          </p>
          <div className="flex flex-col gap-3">
            {FONT_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.key}
                onClick={() => setFontSize(opt.key)}
                className={`flex items-center justify-between rounded-2xl border px-5 py-4 transition-all active:scale-[0.98] ${
                  state.fontSize === opt.key
                    ? "bg-primary/10 border-primary text-primary"
                    : "bg-secondary border-border text-foreground hover:border-primary/40"
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className={`font-bold leading-none ${opt.sizeClass}`}>
                    {opt.preview}
                  </span>
                  <span className="font-semibold text-base">{opt.label}</span>
                </div>
                {state.fontSize === opt.key && (
                  <span className="text-primary">
                    <CheckIcon />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 mb-5">
          <h2 className="text-lg font-bold text-foreground mb-1">Language</h2>
          <p className="text-sm text-muted-foreground mb-5">
            {t(lang, "language_select")}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {LANGUAGES.map((l) => (
              <button
                type="button"
                key={l.code}
                onClick={() => setLanguage(l.code)}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 font-semibold text-sm transition-all active:scale-[0.98] ${
                  state.language === l.code
                    ? "bg-primary/10 border-primary text-primary"
                    : "bg-secondary border-border text-foreground hover:border-primary/40"
                }`}
              >
                <span className="text-xl">{l.flag}</span>
                <span>{l.label}</span>
                {state.language === l.code && (
                  <span className="ml-auto text-primary">
                    <CheckIcon />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Privacy note */}
        <div className="bg-secondary rounded-2xl p-5 border border-border/50">
          <h2 className="text-base font-bold text-foreground mb-2">Privacy</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            navigatER does not store your health information. All answers stay
            on your device during your session only.
          </p>
        </div>
      </div>
    </div>
  );
}
