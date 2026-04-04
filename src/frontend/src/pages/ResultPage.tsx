import { useNavigate } from "react-router-dom";
import { LiveClock } from "../components/LiveClock";
import { ProgressStepper } from "../components/ProgressStepper";
import { TTSButton } from "../components/TTSButton";
import { ZoneBadge } from "../components/ZoneBadge";
import { useTriage } from "../context/TriageContext";
import { t } from "../translations";

export function ResultPage() {
  const navigate = useNavigate();
  const { state, resetSession } = useTriage();
  const lang = state.language;
  const result = state.triageResult;

  if (!result) {
    navigate("/");
    return null;
  }

  const hour = new Date().getHours();
  const clinicOpen = hour >= 8 && hour < 20;

  const zoneLabelKey =
    result.zone === "red"
      ? "zone_red"
      : result.zone === "yellow"
        ? "zone_yellow"
        : "zone_green";

  const zoneMeaning =
    result.zone === "red"
      ? t(lang, "zone_red_meaning")
      : result.zone === "yellow"
        ? t(lang, "zone_yellow_meaning")
        : t(lang, "zone_green_meaning");

  const pageTexts = [
    t(lang, "page_result"),
    t(lang, zoneLabelKey),
    t(lang, "result_why"),
    result.explanation,
    t(lang, "zone_means_title"),
    zoneMeaning,
    t(lang, "care_options_title"),
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={5} />
      <div className="px-5 pb-10 max-w-xl mx-auto w-full">
        {/* TTS at very top, then title */}
        <div className="mt-6 mb-5">
          <TTSButton texts={pageTexts} lang={lang} className="mb-3" />
          <h1 className="text-2xl font-extrabold text-foreground">
            {t(lang, "page_result")}
          </h1>
        </div>

        {/* Zone Badge */}
        <div className="flex flex-col items-center mb-6">
          <ZoneBadge zone={result.zone} label={t(lang, zoneLabelKey)} />
        </div>

        {/* Red Zone emergency CTA */}
        {result.zone === "red" && (
          <div className="bg-red-600 text-white rounded-2xl p-6 mb-5 text-center shadow-lg">
            <div className="font-extrabold text-xl mb-1">
              {t(lang, "red_tips_title")}
            </div>
            <div className="text-sm mb-5 opacity-90">{t(lang, "red_tips")}</div>
            <a
              href="tel:911"
              className="inline-flex items-center gap-2 bg-white text-red-600 font-extrabold px-8 py-4 rounded-full text-lg shadow-md hover:bg-red-50 transition-all active:scale-95"
              data-ocid="result.emergency.button"
            >
              {t(lang, "emergency_call")}
            </a>
          </div>
        )}

        {/* PART 1: Why you ended up in this zone */}
        <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 mb-5">
          <h3 className="font-bold text-foreground mb-3 text-base">
            {t(lang, "result_why_zone")}
          </h3>
          <p className="text-base text-muted-foreground leading-relaxed">
            {result.explanation}
          </p>
        </div>

        {/* PART 2: What this zone means */}
        <div
          className={`rounded-2xl border p-6 mb-5 ${
            result.zone === "red"
              ? "bg-red-50 border-red-200"
              : result.zone === "yellow"
                ? "bg-amber-50 border-amber-200"
                : "bg-emerald-50 border-emerald-200"
          }`}
        >
          <h3
            className={`font-bold text-base mb-3 ${
              result.zone === "red"
                ? "text-red-800"
                : result.zone === "yellow"
                  ? "text-amber-800"
                  : "text-emerald-800"
            }`}
          >
            {t(lang, "zone_means_title")}
          </h3>
          <p
            className={`text-base leading-relaxed ${
              result.zone === "red"
                ? "text-red-700"
                : result.zone === "yellow"
                  ? "text-amber-700"
                  : "text-emerald-700"
            }`}
          >
            {zoneMeaning}
          </p>
        </div>

        {/* Time-aware header */}
        <div className="flex items-center justify-between gap-2 mb-3 px-1">
          <p className="text-sm font-semibold text-foreground">
            {clinicOpen ? t(lang, "clinic_open") : t(lang, "after_hours")}
          </p>
          <LiveClock />
        </div>

        {/* PART 3: Care options to consider */}

        {/* GREEN ZONE care options */}
        {result.zone === "green" && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-5">
            <h3 className="font-bold text-emerald-800 text-lg mb-3">
              {t(lang, "care_options_title")}
            </h3>
            <p className="text-base text-emerald-700 leading-relaxed mb-5">
              {t(lang, "green_selfcare_msg")}
            </p>
            <div className="border-t border-emerald-200 pt-5">
              <p className="text-base text-emerald-700 mb-4">
                {t(lang, "green_pharmacy_optional")}
              </p>
              <a
                href="https://www.google.com/maps/search/pharmacy+near+me"
                target="_blank"
                rel="noopener noreferrer"
                data-ocid="result.green_pharmacy.button"
                className="flex items-center justify-between w-full rounded-2xl bg-emerald-600 text-white font-semibold text-base py-4 px-5 hover:bg-emerald-700 transition-all active:scale-95 shadow-sm"
              >
                <span>{t(lang, "find_pharmacy")}</span>
                <span className="text-white/70">&#8594;</span>
              </a>
            </div>
          </div>
        )}

        {/* YELLOW ZONE care options */}
        {result.zone === "yellow" && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-5">
            <h3 className="font-bold text-amber-800 text-lg mb-2">
              {t(lang, "care_options_title")}
            </h3>
            <p className="text-base text-amber-700 mb-5">
              {t(lang, "options_intro")}
            </p>
            <div className="flex flex-col gap-4">
              <div className="bg-white rounded-2xl border border-amber-200 p-5">
                <div className="font-semibold text-amber-800 text-base mb-2">
                  {t(lang, "yellow_virtual_care")}
                </div>
                <p className="text-sm text-amber-700">
                  {t(lang, "yellow_virtual_desc")}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-amber-200 p-5">
                <div className="font-semibold text-amber-800 text-base mb-2">
                  {t(lang, "yellow_pharmacy_option")}
                </div>
                <p className="text-sm text-amber-700 mb-4">
                  {t(lang, "yellow_pharmacy_desc")}
                </p>
                <a
                  href="https://www.google.com/maps/search/pharmacy+near+me"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ocid="result.yellow_pharmacy.button"
                  className="flex items-center justify-between w-full rounded-xl bg-amber-600 text-white font-semibold text-sm py-3 px-4 hover:bg-amber-700 transition-all active:scale-95"
                >
                  <span>{t(lang, "find_pharmacy")}</span>
                  <span className="text-white/70">&#8594;</span>
                </a>
              </div>
              <div className="bg-white rounded-2xl border border-amber-200 p-5">
                <div className="font-semibold text-amber-800 text-base mb-2">
                  {t(lang, "yellow_walkin_option")}
                </div>
                <p className="text-sm text-amber-700 mb-4">
                  {t(lang, "yellow_walkin_desc")}
                </p>
                <a
                  href="https://www.google.com/maps/search/walk-in+clinic+near+me"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ocid="result.yellow_walkin.button"
                  className="flex items-center justify-between w-full rounded-xl bg-amber-600 text-white font-semibold text-sm py-3 px-4 hover:bg-amber-700 transition-all active:scale-95"
                >
                  <span>{t(lang, "find_clinic")}</span>
                  <span className="text-white/70">&#8594;</span>
                </a>
              </div>
              <div className="bg-white rounded-2xl border border-amber-200 p-5">
                <div className="font-semibold text-amber-800 text-base mb-2">
                  {t(lang, "yellow_family_doc")}
                </div>
                <p className="text-sm text-amber-700">
                  {t(lang, "yellow_family_doc_desc")}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* RED ZONE care options */}
        {result.zone === "red" && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-5">
            <h3 className="font-bold text-red-800 text-lg mb-2">
              {t(lang, "care_options_title")}
            </h3>
            <p className="text-base text-red-700 mb-5">
              {t(lang, "options_intro")}
            </p>
            <div className="flex flex-col gap-4">
              <div className="bg-white rounded-2xl border border-red-200 p-5">
                <div className="font-semibold text-red-800 text-base mb-2">
                  {t(lang, "red_urgent_care")}
                </div>
                <p className="text-sm text-red-700 mb-4">
                  {t(lang, "red_urgent_desc")}
                </p>
                <a
                  href="https://www.google.com/maps/search/urgent+care+near+me"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ocid="result.urgent_care.button"
                  className="flex items-center justify-between w-full rounded-xl bg-red-600 text-white font-semibold text-sm py-3 px-4 hover:bg-red-700 transition-all active:scale-95"
                >
                  <span>{t(lang, "red_urgent_care")}</span>
                  <span className="text-white/70">&#8594;</span>
                </a>
              </div>
              <div className="rounded-2xl border-2 border-red-300 bg-white overflow-hidden">
                <div className="bg-red-600 text-white px-5 py-4 flex items-center justify-between">
                  <span className="font-extrabold text-base tracking-wide">
                    {t(lang, "red_er_option")}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-300 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
                    </span>
                    <span className="text-xs font-semibold text-green-200">
                      Live
                    </span>
                  </span>
                </div>
                <div className="p-5 flex flex-col gap-3">
                  <a
                    href="https://www.google.com/maps/search/emergency+room+near+me"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-ocid="result.find_er.button"
                    className="flex items-center justify-center gap-2 w-full rounded-xl bg-red-600 text-white font-extrabold text-base py-4 shadow-md hover:bg-red-700 transition-all active:scale-95"
                  >
                    {t(lang, "find_er")}
                  </a>
                  <a
                    href="https://www.edwaittimes.ca/"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-ocid="result.er_wait.button"
                    className="flex items-center justify-center gap-2 w-full rounded-xl border-2 border-red-500 bg-white text-red-600 font-bold text-base py-4 hover:bg-red-50 transition-all active:scale-95"
                  >
                    <span>Check ER Wait Times</span>
                  </a>
                </div>
                <p className="text-xs text-center text-muted-foreground pb-3">
                  Wait times via{" "}
                  <a
                    href="https://www.edwaittimes.ca/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-primary transition-colors"
                  >
                    edwaittimes.ca
                  </a>
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          data-ocid="result.start_over.button"
          onClick={() => {
            resetSession();
            navigate("/");
          }}
          className="w-full h-16 rounded-full bg-foreground text-background font-bold text-base hover:bg-foreground/90 transition-all active:scale-95 shadow-md mt-2"
        >
          {t(lang, "start_over")}
        </button>

        <p className="text-center text-xs text-muted-foreground mt-6">
          &copy; {new Date().getFullYear()} navigatER. This app does not
          diagnose health problems. It only helps guide you to the right care.
        </p>
      </div>
    </div>
  );
}
