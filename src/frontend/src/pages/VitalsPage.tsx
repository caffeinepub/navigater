import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProgressStepper } from "../components/ProgressStepper";
import { QuestionCard } from "../components/QuestionCard";
import { useTriage } from "../context/TriageContext";
import { calculateTriage } from "../engine/triageEngine";
import { t } from "../translations";

const RED_FLAGS = [
  "rf_chest_pain",
  "rf_one_side_weakness",
  "rf_trouble_breathing",
  "rf_confusion",
  "rf_trouble_speaking",
  "rf_severe_pain",
  "rf_fever_stiff_neck",
  "rf_bleeding",
  "rf_head_injury",
];

export function VitalsPage() {
  const navigate = useNavigate();
  const { state, setRedFlags, setVitals, setTriageResult } = useTriage();
  const lang = state.language;
  const [phase, setPhase] = useState<"redflags" | "vitals">("redflags");
  const [rfIndex, setRfIndex] = useState(0);
  const [vitalsStep, setVitalsStep] = useState(0);

  const handleRedFlag = (isYes: boolean) => {
    if (isYes) {
      const flagKey = RED_FLAGS[rfIndex];
      const flagLabel = t(lang, flagKey);
      const flags = [flagLabel];
      setRedFlags(flags);
      const result = calculateTriage({
        redFlags: flags,
        symptoms: state.symptoms,
        vitals: state.vitals,
        medicalHistory: state.medicalHistory,
        bodyPart: state.bodyPart,
      });
      setTriageResult(result);
      navigate("/result");
    } else {
      if (rfIndex < RED_FLAGS.length - 1) {
        setRfIndex(rfIndex + 1);
      } else {
        setPhase("vitals");
      }
    }
  };

  const vitalsQuestions = [
    {
      key: "bloodPressure",
      question: t(lang, "bp_question"),
      options: [
        { key: "bp_normal", label: t(lang, "bp_normal") },
        { key: "bp_low", label: t(lang, "bp_low") },
        { key: "bp_high", label: t(lang, "bp_high") },
        { key: "bp_unknown", label: t(lang, "bp_unknown") },
      ],
    },
    {
      key: "heartRate",
      question: t(lang, "hr_question"),
      options: [
        { key: "hr_normal", label: t(lang, "hr_normal") },
        { key: "hr_fast", label: t(lang, "hr_fast") },
        { key: "hr_slow", label: t(lang, "hr_slow") },
        { key: "hr_unknown", label: t(lang, "hr_unknown") },
      ],
    },
    {
      key: "breathingRate",
      question: t(lang, "br_question"),
      options: [
        { key: "br_normal", label: t(lang, "br_normal") },
        { key: "br_fast", label: t(lang, "br_fast") },
        { key: "br_slow", label: t(lang, "br_slow") },
        { key: "br_unknown", label: t(lang, "br_unknown") },
      ],
    },
    {
      key: "temperature",
      question: t(lang, "temp_question"),
      options: [
        { key: "temp_normal", label: t(lang, "temp_normal") },
        { key: "temp_low_fever", label: t(lang, "temp_low_fever") },
        { key: "temp_high_fever", label: t(lang, "temp_high_fever") },
        { key: "temp_unknown", label: t(lang, "temp_unknown") },
      ],
    },
  ];

  const handleVital = (key: string, value: string) => {
    setVitals({ [key]: value } as Parameters<typeof setVitals>[0]);
    if (vitalsStep < vitalsQuestions.length - 1) {
      setVitalsStep(vitalsStep + 1);
    } else {
      navigate("/body-select");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={3} />
      <div className="px-5 pb-8 max-w-xl mx-auto w-full">
        {phase === "redflags" ? (
          <>
            <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mt-6 mb-5 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">🚨</span>
              </div>
              <div>
                <h2 className="text-base font-bold text-red-700">
                  {t(lang, "red_flags_title")}
                </h2>
                <p className="text-sm text-red-500">
                  {t(lang, "red_flags_intro")}
                </p>
              </div>
            </div>
            <div className="text-sm text-muted-foreground text-center mb-3">
              {rfIndex + 1} / {RED_FLAGS.length}
            </div>
            <QuestionCard question={t(lang, RED_FLAGS[rfIndex])} lang={lang}>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => handleRedFlag(true)}
                  className="flex-1 h-16 rounded-2xl bg-red-100 border border-red-300 text-red-700 font-bold text-lg hover:bg-red-200 transition-all active:scale-95"
                >
                  {t(lang, "yes")}
                </button>
                <button
                  type="button"
                  onClick={() => handleRedFlag(false)}
                  className="flex-1 h-16 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-700 font-bold text-lg hover:bg-emerald-200 transition-all active:scale-95"
                >
                  {t(lang, "no")}
                </button>
              </div>
            </QuestionCard>
          </>
        ) : (
          <>
            <div className="bg-card rounded-2xl shadow-card border border-border/50 p-5 mt-6 mb-5 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">📊</span>
              </div>
              <div>
                <h2 className="text-base font-bold text-foreground">
                  {t(lang, "vitals_title")}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {t(lang, "vitals_intro")}
                </p>
              </div>
            </div>
            <div className="text-sm text-muted-foreground text-center mb-3">
              {vitalsStep + 1} / {vitalsQuestions.length}
            </div>
            <QuestionCard
              question={vitalsQuestions[vitalsStep].question}
              lang={lang}
            >
              <div className="flex flex-col gap-4">
                {vitalsQuestions[vitalsStep].options.map((opt) => (
                  <button
                    type="button"
                    key={opt.key}
                    onClick={() =>
                      handleVital(vitalsQuestions[vitalsStep].key, opt.key)
                    }
                    className="h-16 rounded-2xl bg-secondary border border-border text-foreground font-semibold text-base hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all active:scale-95"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </QuestionCard>
          </>
        )}
      </div>
    </div>
  );
}
