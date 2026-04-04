import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProgressStepper } from "../components/ProgressStepper";
import { QuestionCard } from "../components/QuestionCard";
import { useTriage } from "../context/TriageContext";
import { t } from "../translations";

export function BasicInfoPage() {
  const navigate = useNavigate();
  const { state, setPersonalInfo } = useTriage();
  const lang = state.language;
  const [step, setStep] = useState(0);
  const [locationText, setLocationText] = useState("");

  const ageRanges = [
    { key: "under12", label: t(lang, "age_under12") },
    { key: "12_17", label: t(lang, "age_12_17") },
    { key: "18_34", label: t(lang, "age_18_34") },
    { key: "35_54", label: t(lang, "age_35_54") },
    { key: "55_69", label: t(lang, "age_55_69") },
    { key: "70plus", label: t(lang, "age_70plus") },
  ];

  const genders = [
    { key: "male", label: t(lang, "gender_male") },
    { key: "female", label: t(lang, "gender_female") },
    { key: "other", label: t(lang, "gender_other") },
    { key: "prefer_not", label: t(lang, "gender_prefer_not") },
  ];

  const detectLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = `${pos.coords.latitude.toFixed(2)},${pos.coords.longitude.toFixed(2)}`;
          setLocationText(loc);
          setPersonalInfo({ location: loc });
        },
        () => setLocationText("Location unavailable"),
      );
    }
  };

  const selectAge = (key: string) => {
    setPersonalInfo({ ageRange: key });
    setStep(1);
  };

  const selectGender = (key: string) => {
    setPersonalInfo({ gender: key });
    setStep(2);
  };

  const submitLocation = () => {
    const loc = locationText.trim() || "Unknown";
    setPersonalInfo({ location: loc });
    navigate("/medical-history");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={2} />
      <div className="px-5 pb-8 max-w-xl mx-auto w-full">
        <h1 className="text-2xl font-extrabold text-foreground mt-6 mb-5 text-center">
          {t(lang, "page_basic_info")}
        </h1>

        {step === 0 && (
          <QuestionCard question={t(lang, "age_question")} lang={lang}>
            <div className="grid grid-cols-2 gap-4">
              {ageRanges.map((r) => (
                <button
                  type="button"
                  key={r.key}
                  onClick={() => selectAge(r.key)}
                  className="h-16 rounded-2xl bg-secondary border border-border text-foreground font-semibold text-base hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all active:scale-95"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </QuestionCard>
        )}

        {step === 1 && (
          <QuestionCard question={t(lang, "gender_question")} lang={lang}>
            <div className="flex flex-col gap-4">
              {genders.map((g) => (
                <button
                  type="button"
                  key={g.key}
                  onClick={() => selectGender(g.key)}
                  className="h-16 rounded-2xl bg-secondary border border-border text-foreground font-semibold text-base hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all active:scale-95"
                >
                  {g.label}
                </button>
              ))}
            </div>
          </QuestionCard>
        )}

        {step === 2 && (
          <QuestionCard question={t(lang, "location_question")} lang={lang}>
            <button
              type="button"
              onClick={detectLocation}
              className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-semibold text-base mb-4 hover:bg-primary/90 transition-all active:scale-95"
            >
              {t(lang, "location_detect")}
            </button>
            <input
              type="text"
              value={locationText}
              onChange={(e) => setLocationText(e.target.value)}
              placeholder={t(lang, "location_placeholder")}
              className="w-full border border-border rounded-2xl px-4 py-4 text-foreground bg-background focus:outline-none focus:ring-2 focus:ring-primary mb-4 text-base"
            />
            <button
              type="button"
              onClick={submitLocation}
              className="w-full h-16 rounded-full bg-foreground text-background font-bold text-base hover:bg-foreground/90 transition-all active:scale-95"
            >
              {t(lang, "continue_btn")}
            </button>
          </QuestionCard>
        )}
      </div>
    </div>
  );
}
