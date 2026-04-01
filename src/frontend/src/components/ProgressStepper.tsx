import { useTriage } from "../context/TriageContext";
import { t } from "../translations";

interface Props {
  currentStep: number;
}

export function ProgressStepper({ currentStep }: Props) {
  const { state } = useTriage();
  const lang = state.language;
  const steps = [
    t(lang, "step_1"),
    t(lang, "step_2"),
    t(lang, "step_3"),
    t(lang, "step_4"),
    t(lang, "step_5"),
  ];

  return (
    <div className="flex items-center justify-center gap-1 py-4 px-4 bg-card border-b border-border shadow-xs">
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
                {isDone ? "✓" : step}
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
  );
}
