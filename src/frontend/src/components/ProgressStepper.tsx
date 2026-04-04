import { useNavigate } from "react-router-dom";
import { useTriage } from "../context/TriageContext";
import { t } from "../translations";

interface Props {
  currentStep: number;
}

function GearIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
      role="img"
      aria-label="Settings"
    >
      <title>Settings</title>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export function ProgressStepper({ currentStep }: Props) {
  const { state } = useTriage();
  const navigate = useNavigate();
  const lang = state.language;
  const steps = [
    t(lang, "step_1"),
    t(lang, "step_2"),
    t(lang, "step_3"),
    t(lang, "step_4"),
    t(lang, "step_5"),
  ];

  return (
    <div className="flex items-center justify-between gap-1 py-3 px-4 bg-card border-b border-border shadow-xs">
      {/* Steps */}
      <div className="flex items-center gap-1 flex-1">
        {steps.map((label, idx) => {
          const step = idx + 1;
          const isActive = step === currentStep;
          const isDone = step < currentStep;
          return (
            <div key={step} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md scale-110"
                      : isDone
                        ? "bg-primary/30 text-primary"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isDone ? "\u2713" : step}
                </div>
                <span
                  className={`text-[9px] mt-0.5 font-semibold tracking-tight ${
                    isActive ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`h-px w-5 mx-1 mb-4 transition-all ${
                    isDone ? "bg-primary/50" : "bg-border"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Settings gear */}
      <button
        type="button"
        onClick={() => navigate("/settings")}
        aria-label="Open settings"
        className="ml-2 w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all flex-shrink-0"
      >
        <GearIcon />
      </button>
    </div>
  );
}
