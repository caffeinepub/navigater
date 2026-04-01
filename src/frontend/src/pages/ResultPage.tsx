import { useNavigate } from "react-router-dom";
import { LiveClock } from "../components/LiveClock";
import { ProgressStepper } from "../components/ProgressStepper";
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

  const allMapsLinks = [
    {
      label: t(lang, "find_er"),
      url: "https://www.google.com/maps/search/emergency+room+near+me",
      className: "bg-red-50 border-red-200 text-red-700 hover:bg-red-100",
      zones: ["red", "yellow", "green"],
    },
    {
      label: t(lang, "find_clinic"),
      url: "https://www.google.com/maps/search/walk-in+clinic+near+me",
      className:
        "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100",
      zones: ["yellow", "green"],
    },
    {
      label: t(lang, "find_pharmacy"),
      url: "https://www.google.com/maps/search/pharmacy+near+me",
      className:
        "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100",
      zones: ["yellow", "green"],
    },
  ];

  // For yellow: show clinic + pharmacy first, then ER
  const mapsLinks =
    result.zone === "yellow"
      ? [
          allMapsLinks[1], // clinic
          allMapsLinks[2], // pharmacy
          allMapsLinks[0], // er
        ]
      : allMapsLinks.filter((l) => l.zones.includes(result.zone));

  const zoneLabelKey =
    result.zone === "red"
      ? "zone_red"
      : result.zone === "yellow"
        ? "zone_yellow"
        : "zone_green";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={5} />
      <div className="px-5 pb-10 max-w-xl mx-auto w-full">
        <h1 className="text-2xl font-extrabold text-foreground mt-6 mb-5 text-center">
          {t(lang, "page_result")}
        </h1>

        {/* Zone Badge */}
        <div className="flex flex-col items-center mb-6">
          <ZoneBadge zone={result.zone} label={t(lang, zoneLabelKey)} />
        </div>

        {/* Red Zone emergency CTA */}
        {result.zone === "red" && (
          <div className="bg-red-600 text-white rounded-2xl p-5 mb-4 text-center shadow-lg">
            <div className="font-extrabold text-xl mb-1">
              {t(lang, "red_tips_title")}
            </div>
            <div className="text-sm mb-4 opacity-90">{t(lang, "red_tips")}</div>
            <a
              href="tel:911"
              className="inline-flex items-center gap-2 bg-white text-red-600 font-extrabold px-8 py-3 rounded-full text-lg shadow-md hover:bg-red-50 transition-all active:scale-95"
              data-ocid="result.emergency.button"
            >
              {t(lang, "emergency_call")}
            </a>
          </div>
        )}

        {/* Why this zone */}
        <div className="bg-card rounded-2xl shadow-card border border-border/50 p-5 mb-4">
          <h3 className="font-bold text-foreground mb-2">
            {t(lang, "result_why")}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {result.explanation}
          </p>
        </div>

        {/* Zone callout boxes */}
        {result.zone === "red" && (
          <div className="bg-red-50 border-l-4 border-red-500 rounded-2xl p-5 mb-4">
            <div className="mb-2">
              <span className="font-bold text-red-700 text-base">
                Emergency Care Required
              </span>
            </div>
            <p className="text-sm text-red-800 leading-relaxed">
              Chest pain plus trouble breathing may require urgent tests that
              cannot be handled at home.{" "}
              <strong>
                Do not wait — go to the emergency room immediately.
              </strong>
            </p>
          </div>
        )}
        {result.zone === "yellow" && (
          <div className="bg-amber-50 border-l-4 border-amber-500 rounded-2xl p-5 mb-4">
            <div className="mb-2">
              <span className="font-bold text-amber-700 text-base">
                Urgent Care Needed
              </span>
            </div>
            <p className="text-sm text-amber-800 leading-relaxed">
              Your symptoms need medical attention and evaluation soon. A
              walk-in clinic or pharmacy may be able to help.{" "}
              <strong>
                Medical attention and evaluation is needed — do not wait too
                long.
              </strong>
            </p>
          </div>
        )}
        {result.zone === "green" && (
          <div className="bg-emerald-50 border-l-4 border-emerald-500 rounded-2xl p-5 mb-4">
            <div className="mb-2">
              <span className="font-bold text-emerald-700 text-base">
                Self-Care Appropriate
              </span>
            </div>
            <p className="text-sm text-emerald-800 leading-relaxed">
              Self-care is appropriate right now.{" "}
              <strong>
                Rest, monitor your symptoms, and seek medical attention if
                things get worse.
              </strong>
            </p>
          </div>
        )}

        {/* Time-aware care guidance */}
        <div className="bg-card rounded-2xl shadow-card border border-border/50 p-5 mb-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-foreground">
                {clinicOpen ? t(lang, "clinic_open") : t(lang, "after_hours")}
              </p>
            </div>
            <LiveClock />
          </div>
          <h3 className="font-bold text-foreground mb-3">
            {t(lang, "result_care")}
          </h3>

          {/* Red zone: prominent combined ER card */}
          {result.zone === "red" ? (
            <div className="rounded-xl border-2 border-red-300 bg-red-50 overflow-hidden">
              <div className="bg-red-600 text-white px-4 py-3 flex items-center gap-2">
                <span className="font-extrabold text-base tracking-wide">
                  Emergency Room
                </span>
              </div>
              <div className="p-4 flex flex-col gap-3">
                <a
                  href="https://www.google.com/maps/search/emergency+room+near+me"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ocid="result.find_er.button"
                  className="flex items-center justify-center gap-2 w-full rounded-xl bg-red-600 text-white font-extrabold text-base py-4 shadow-md hover:bg-red-700 transition-all active:scale-95"
                >
                  Find Nearest ER
                </a>
                <a
                  href="https://www.edwaittimes.ca/"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ocid="result.er_wait.button"
                  className="flex items-center justify-center gap-2 w-full rounded-xl border-2 border-red-500 bg-white text-red-600 font-bold text-base py-4 hover:bg-red-50 transition-all active:scale-95"
                >
                  <span>Check ER Wait Times</span>
                  <span className="flex items-center gap-1 ml-1">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                    </span>
                    <span className="text-xs font-semibold text-green-600">
                      Live
                    </span>
                  </span>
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
          ) : (
            <div className="flex flex-col gap-2">
              {mapsLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ocid="result.maps.link"
                  className={`flex items-center gap-3 h-13 rounded-xl border px-4 py-3 font-semibold text-sm transition-all ${link.className}`}
                >
                  <span>{link.label}</span>
                  <span className="ml-auto text-xs opacity-60">&#8594;</span>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Education section */}
        <div className="bg-card rounded-2xl shadow-card border border-border/50 p-5 mb-4">
          {result.zone === "green" && (
            <>
              <h3 className="font-bold text-emerald-700 mb-2">
                {t(lang, "green_tips_title")}
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                {t(lang, "green_tips")}
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-xs text-amber-700">
                  {t(lang, "green_escalate")}
                </p>
              </div>
            </>
          )}
          {result.zone === "yellow" && (
            <>
              <h3 className="font-bold text-amber-700 mb-2">
                {t(lang, "yellow_tips_title")}
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                {t(lang, "yellow_tips")}
              </p>
              <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                <p className="text-xs text-red-600">
                  {t(lang, "yellow_escalate")}
                </p>
              </div>
            </>
          )}
          {result.zone === "red" && (
            <>
              <h3 className="font-bold text-red-700 mb-2">
                {t(lang, "red_tips_title")}
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                {t(lang, "red_tips")}
              </p>
            </>
          )}
          {result.advice.length > 0 && (
            <ul className="mt-3 space-y-2">
              {result.advice.map((item) => (
                <li
                  key={item}
                  className="text-xs text-muted-foreground flex gap-2 items-start"
                >
                  <span className="text-primary font-bold mt-0.5">&#8226;</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          data-ocid="result.start_over.button"
          onClick={() => {
            resetSession();
            navigate("/");
          }}
          className="w-full h-14 rounded-full bg-foreground text-background font-bold text-base hover:bg-foreground/90 transition-all active:scale-95 shadow-md"
        >
          {t(lang, "start_over")}
        </button>

        <p className="text-center text-xs text-muted-foreground mt-6">
          &copy; {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            className="underline hover:text-primary"
            target="_blank"
            rel="noopener noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
