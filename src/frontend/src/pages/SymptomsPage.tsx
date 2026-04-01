import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ProgressStepper } from "../components/ProgressStepper";
import { QuestionCard } from "../components/QuestionCard";
import { useTriage } from "../context/TriageContext";
import { calculateTriage } from "../engine/triageEngine";
import { t } from "../translations";

interface Question {
  key: string;
  questionKey: string;
  type: "pain_scale" | "yn" | "choice";
  options?: { key: string; labelKey: string }[];
}

const BODY_PART_QUESTIONS: Record<string, Question[]> = {
  head: [
    { key: "did_hit_head", questionKey: "did_hit_head", type: "yn" },
    { key: "feel_dizzy", questionKey: "feel_dizzy", type: "yn" },
    { key: "feel_confused", questionKey: "feel_confused", type: "yn" },
    { key: "feel_nauseous", questionKey: "feel_nauseous", type: "yn" },
    { key: "pain_sudden", questionKey: "pain_sudden", type: "yn" },
  ],
  face: [
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
    { key: "bleeding", questionKey: "bleeding", type: "yn" },
    { key: "numbness", questionKey: "numbness", type: "yn" },
  ],
  neck: [
    { key: "neck_stiff", questionKey: "neck_stiff", type: "yn" },
    { key: "have_fever", questionKey: "have_fever", type: "yn" },
    {
      key: "pain_with_movement",
      questionKey: "pain_with_movement",
      type: "yn",
    },
  ],
  chest: [
    { key: "chest_tight", questionKey: "chest_tight", type: "yn" },
    { key: "trouble_breathing", questionKey: "trouble_breathing", type: "yn" },
    { key: "pain_spreading", questionKey: "pain_spreading", type: "yn" },
    { key: "pain_sudden", questionKey: "pain_sudden", type: "yn" },
  ],
  back: [
    { key: "heavy_lifting", questionKey: "heavy_lifting", type: "yn" },
    { key: "numbness", questionKey: "numbness", type: "yn" },
    {
      key: "sharp_or_dull",
      questionKey: "sharp_or_dull",
      type: "choice",
      options: [
        { key: "sharp", labelKey: "sharp" },
        { key: "dull", labelKey: "dull" },
      ],
    },
  ],
  stomach: [
    { key: "feel_nauseous", questionKey: "feel_nauseous", type: "yn" },
    { key: "have_fever", questionKey: "have_fever", type: "yn" },
    { key: "stomach_hard", questionKey: "stomach_hard", type: "yn" },
    { key: "eating_worse", questionKey: "eating_worse", type: "yn" },
  ],
  hip: [
    { key: "cause_fall", questionKey: "cause_fall", type: "yn" },
    { key: "pain_walking", questionKey: "pain_walking", type: "yn" },
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
  ],
  arm: [
    { key: "hand_color", questionKey: "hand_color", type: "yn" },
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
    {
      key: "when_start",
      questionKey: "when_start",
      type: "choice",
      options: [
        { key: "today", labelKey: "start_today" },
        { key: "yesterday", labelKey: "start_yesterday" },
        { key: "days_ago", labelKey: "start_days_ago" },
        { key: "week_plus", labelKey: "start_week_plus" },
      ],
    },
  ],
  elbow: [
    { key: "can_bend_elbow", questionKey: "can_bend_elbow", type: "yn" },
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
    {
      key: "pain_with_movement",
      questionKey: "pain_with_movement",
      type: "yn",
    },
  ],
  hand: [
    { key: "fingers_numb", questionKey: "fingers_numb", type: "yn" },
    { key: "hand_cold", questionKey: "hand_cold", type: "yn" },
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
  ],
  leg: [
    { key: "can_walk", questionKey: "can_walk", type: "yn" },
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
  ],
  knee: [
    { key: "can_bend_knee", questionKey: "can_bend_knee", type: "yn" },
    { key: "can_walk", questionKey: "can_walk", type: "yn" },
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
    { key: "knee_twist", questionKey: "knee_twist", type: "yn" },
  ],
  foot: [
    { key: "can_stand", questionKey: "can_stand", type: "yn" },
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
  ],
  rear: [
    { key: "can_sit", questionKey: "can_sit", type: "yn" },
    { key: "bleeding", questionKey: "bleeding", type: "yn" },
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
    {
      key: "pain_sitting_moving",
      questionKey: "pain_sitting_moving",
      type: "yn",
    },
  ],
};

const UNIVERSAL_QUESTIONS: Question[] = [
  { key: "pain_scale", questionKey: "pain_scale_question", type: "pain_scale" },
  {
    key: "movement",
    questionKey: "movement_question",
    type: "choice",
    options: [
      { key: "yes", labelKey: "movement_yes" },
      { key: "little", labelKey: "movement_little" },
      { key: "no", labelKey: "movement_no" },
    ],
  },
  {
    key: "cause",
    questionKey: "cause_question",
    type: "choice",
    options: [
      { key: "fall", labelKey: "cause_fall" },
      { key: "hit", labelKey: "cause_hit" },
      { key: "sports", labelKey: "cause_sports" },
      { key: "lifting", labelKey: "cause_lifting" },
      { key: "no_reason", labelKey: "cause_no_reason" },
      { key: "other", labelKey: "cause_other" },
    ],
  },
];

export function SymptomsPage() {
  const navigate = useNavigate();
  const { bodyPart } = useParams<{ bodyPart: string }>();
  const { state, addSymptom, setTriageResult } = useTriage();
  const lang = state.language;
  const [qIndex, setQIndex] = useState(0);

  const partQuestions = BODY_PART_QUESTIONS[bodyPart ?? "head"] ?? [];
  const allQuestions = [...UNIVERSAL_QUESTIONS, ...partQuestions];
  const currentQ = allQuestions[qIndex];

  const handleAnswer = (key: string, value: string) => {
    addSymptom(key, value);
    if (qIndex < allQuestions.length - 1) {
      setQIndex(qIndex + 1);
    } else {
      const updatedSymptoms: [string, string][] = [
        ...state.symptoms.filter(([k]) => k !== key),
        [key, value],
      ];
      const result = calculateTriage({
        redFlags: state.redFlags,
        symptoms: updatedSymptoms,
        vitals: state.vitals,
        medicalHistory: state.medicalHistory,
        bodyPart: bodyPart ?? "",
      });
      setTriageResult(result);
      navigate("/result");
    }
  };

  const getOptionsText = (q: Question): string => {
    if (q.type === "pain_scale") {
      return "1, 2, 3, 4, 5, 6, 7, 8, 9, or 10";
    }
    if (q.type === "yn") {
      return `${t(lang, "yes")} or ${t(lang, "no")}`;
    }
    if (q.type === "choice" && q.options) {
      return q.options.map((opt) => t(lang, opt.labelKey)).join(", or ");
    }
    return "";
  };

  const paintScaleColors = (n: number) => {
    if (n <= 3)
      return "bg-emerald-100 border-emerald-400 text-emerald-700 hover:bg-emerald-200";
    if (n <= 6)
      return "bg-amber-100 border-amber-400 text-amber-700 hover:bg-amber-200";
    if (n <= 8)
      return "bg-orange-100 border-orange-400 text-orange-700 hover:bg-orange-200";
    return "bg-red-100 border-red-400 text-red-700 hover:bg-red-200";
  };

  if (!currentQ) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={4} />
      <div className="px-5 pb-8 max-w-xl mx-auto w-full">
        <div className="flex items-center gap-2 mt-6 mb-4">
          <h1 className="text-2xl font-extrabold text-foreground">
            {t(lang, `body_${bodyPart}`)}
          </h1>
          <span className="text-sm text-muted-foreground">
            {qIndex + 1}/{allQuestions.length}
          </span>
        </div>

        <div className="w-full bg-muted rounded-full h-1.5 mb-5">
          <div
            className="bg-primary h-1.5 rounded-full transition-all"
            style={{ width: `${(qIndex / allQuestions.length) * 100}%` }}
          />
        </div>

        {currentQ.type === "pain_scale" && (
          <QuestionCard
            question={t(lang, currentQ.questionKey)}
            hint={t(lang, "pain_hint")}
            lang={lang}
            optionsText={getOptionsText(currentQ)}
          >
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => handleAnswer("pain_scale", String(n))}
                  className={`h-13 rounded-xl border font-bold text-base transition-all active:scale-95 py-3 ${paintScaleColors(n)}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </QuestionCard>
        )}

        {currentQ.type === "yn" && (
          <QuestionCard
            question={t(lang, currentQ.questionKey)}
            lang={lang}
            optionsText={getOptionsText(currentQ)}
          >
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => handleAnswer(currentQ.key, "yes")}
                className="flex-1 h-14 rounded-xl bg-primary/10 border border-primary/30 text-primary font-bold text-lg hover:bg-primary hover:text-primary-foreground transition-all active:scale-95"
              >
                {t(lang, "yes")}
              </button>
              <button
                type="button"
                onClick={() => handleAnswer(currentQ.key, "no")}
                className="flex-1 h-14 rounded-xl bg-muted border border-border text-muted-foreground font-bold text-lg hover:bg-muted/80 transition-all active:scale-95"
              >
                {t(lang, "no")}
              </button>
            </div>
          </QuestionCard>
        )}

        {currentQ.type === "choice" && currentQ.options && (
          <QuestionCard
            question={t(lang, currentQ.questionKey)}
            lang={lang}
            optionsText={getOptionsText(currentQ)}
          >
            <div className="grid grid-cols-2 gap-3">
              {currentQ.options.map((opt) => (
                <button
                  type="button"
                  key={opt.key}
                  onClick={() => handleAnswer(currentQ.key, opt.key)}
                  className="min-h-[52px] rounded-xl bg-secondary border border-border text-foreground font-semibold text-sm px-3 py-2 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all active:scale-95"
                >
                  {t(lang, opt.labelKey)}
                </button>
              ))}
            </div>
          </QuestionCard>
        )}
      </div>
    </div>
  );
}
