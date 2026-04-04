import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ProgressStepper } from "../components/ProgressStepper";
import { QuestionCard } from "../components/QuestionCard";
import { TTSButton } from "../components/TTSButton";
import { useTriage } from "../context/TriageContext";
import { calculateTriage } from "../engine/triageEngine";
import { LANG_CODES, t } from "../translations";

type SpeechRecognitionConstructor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult:
    | ((e: {
        results: { [i: number]: { [i: number]: { transcript: string } } };
      }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
};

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
  upper_back: [
    { key: "heavy_lifting", questionKey: "heavy_lifting", type: "yn" },
    { key: "numbness", questionKey: "numbness", type: "yn" },
    {
      key: "pain_with_movement",
      questionKey: "pain_with_movement",
      type: "yn",
    },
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
  lower_back: [
    {
      key: "pain_with_movement",
      questionKey: "pain_with_movement",
      type: "yn",
    },
    {
      key: "pain_leg_radiation",
      questionKey: "pain_leg_radiation",
      type: "yn",
    },
    { key: "muscle_stiffness", questionKey: "muscle_stiffness", type: "yn" },
    {
      key: "difficulty_standing",
      questionKey: "difficulty_standing",
      type: "yn",
    },
    { key: "numbness", questionKey: "numbness", type: "yn" },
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
  fingers: [
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
    { key: "finger_stiffness", questionKey: "finger_stiffness", type: "yn" },
    { key: "numbness", questionKey: "numbness", type: "yn" },
    {
      key: "which_finger",
      questionKey: "which_finger",
      type: "choice",
      options: [
        { key: "thumb", labelKey: "finger_thumb" },
        { key: "index", labelKey: "finger_index" },
        { key: "middle", labelKey: "finger_middle" },
        { key: "ring", labelKey: "finger_ring" },
        { key: "pinky", labelKey: "finger_pinky" },
        { key: "multiple", labelKey: "finger_multiple" },
      ],
    },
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
  back_of_legs: [
    { key: "can_walk", questionKey: "can_walk", type: "yn" },
    { key: "swelling_bruising", questionKey: "swelling_bruising", type: "yn" },
    { key: "numbness", questionKey: "numbness", type: "yn" },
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

function MicIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className="w-4 h-4"
      role="img"
      aria-label="Microphone"
    >
      <title>Microphone</title>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 10v2a7 7 0 0 1-14 0v-2"
      />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

export function SymptomsPage() {
  const navigate = useNavigate();
  const { bodyPart } = useParams<{ bodyPart: string }>();
  const {
    state,
    addSymptom,
    setTriageResult,
    setOtherCauseDescription,
    setDidAnythingHappenToday,
  } = useTriage();
  const lang = state.language;
  const [qIndex, setQIndex] = useState(0);

  const [causeAnswered, setCauseAnswered] = useState(false);
  const [selectedCause, setSelectedCause] = useState<string | null>(null);
  const [otherCauseText, setOtherCauseText] = useState(
    state.otherCauseDescription ?? "",
  );
  const [didAnythingText, setDidAnythingText] = useState(
    state.didAnythingHappenToday ?? "",
  );
  const [showDidAnything, setShowDidAnything] = useState(false);
  const [listeningFor, setListeningFor] = useState<"other" | "today" | null>(
    null,
  );

  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  const SR = w.SpeechRecognition || w.webkitSpeechRecognition;

  const startVoice = (field: "other" | "today") => {
    if (!SR) return;
    const recognition = new SR();
    recognition.lang = LANG_CODES[lang] ?? "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListeningFor(field);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      if (field === "other") {
        setOtherCauseText((prev) =>
          prev ? `${prev} ${transcript}` : transcript,
        );
      } else {
        setDidAnythingText((prev) =>
          prev ? `${prev} ${transcript}` : transcript,
        );
      }
      setListeningFor(null);
    };
    recognition.onerror = () => setListeningFor(null);
    recognition.onend = () => setListeningFor(null);
    recognition.start();
  };

  const partQuestions = BODY_PART_QUESTIONS[bodyPart ?? "head"] ?? [];
  const allQuestions = [...UNIVERSAL_QUESTIONS, ...partQuestions];
  const currentQ = allQuestions[qIndex];
  const isCauseQuestion = currentQ?.key === "cause";

  const handleAnswer = (key: string, value: string) => {
    addSymptom(key, value);
    if (key === "cause") {
      setSelectedCause(value);
      setCauseAnswered(true);
      if (value === "other") return;
      setShowDidAnything(true);
      return;
    }
    if (qIndex < allQuestions.length - 1) {
      setQIndex(qIndex + 1);
    } else {
      finishTriage(key, value);
    }
  };

  const advanceFromCause = () => {
    if (selectedCause === "other")
      setOtherCauseDescription(otherCauseText.trim());
    setShowDidAnything(true);
  };

  const advanceFromDidAnything = () => {
    setDidAnythingHappenToday(didAnythingText.trim());
    if (qIndex < allQuestions.length - 1) {
      setCauseAnswered(false);
      setSelectedCause(null);
      setShowDidAnything(false);
      setQIndex(qIndex + 1);
    } else {
      finishTriage("cause", selectedCause ?? "");
    }
  };

  const finishTriage = (lastKey: string, lastValue: string) => {
    const updatedSymptoms: [string, string][] = [
      ...state.symptoms.filter(([k]) => k !== lastKey),
      [lastKey, lastValue],
    ];
    const result = calculateTriage({
      redFlags: state.redFlags,
      symptoms: updatedSymptoms,
      vitals: state.vitals,
      medicalHistory: state.medicalHistory,
      bodyPart: bodyPart ?? "",
      ageRange: state.personalInfo.ageRange,
    });
    setTriageResult(result);
    navigate("/result");
  };

  const getOptionsText = (q: Question): string => {
    if (q.type === "pain_scale") return "1, 2, 3, 4, 5, 6, 7, 8, 9, or 10";
    if (q.type === "yn") return `${t(lang, "yes")} or ${t(lang, "no")}`;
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

  const pageTexts = currentQ
    ? [
        t(lang, `body_${bodyPart}`),
        t(lang, currentQ.questionKey),
        ...(currentQ.options ?? []).map((o) => t(lang, o.labelKey)),
      ]
    : [];

  if (!currentQ) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={4} />
      <div className="px-5 pb-8 max-w-xl mx-auto w-full">
        {/* Page header: TTS button at very top, then title */}
        <div className="mt-6 mb-4">
          <TTSButton texts={pageTexts} lang={lang} className="mb-3" />
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-foreground">
              {t(lang, `body_${bodyPart}`)}
            </h1>
            <span className="text-sm text-muted-foreground">
              {qIndex + 1}/{allQuestions.length}
            </span>
          </div>
        </div>

        <div className="w-full bg-muted rounded-full h-2 mb-5">
          <div
            className="bg-primary h-2 rounded-full transition-all"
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
                  className={`h-14 rounded-2xl border font-bold text-lg transition-all active:scale-95 ${paintScaleColors(n)}`}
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
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => handleAnswer(currentQ.key, "yes")}
                className="flex-1 h-16 rounded-2xl bg-primary/10 border border-primary/30 text-primary font-bold text-lg hover:bg-primary hover:text-primary-foreground transition-all active:scale-95"
              >
                {t(lang, "yes")}
              </button>
              <button
                type="button"
                onClick={() => handleAnswer(currentQ.key, "no")}
                className="flex-1 h-16 rounded-2xl bg-muted border border-border text-muted-foreground font-bold text-lg hover:bg-muted/80 transition-all active:scale-95"
              >
                {t(lang, "no")}
              </button>
            </div>
          </QuestionCard>
        )}

        {currentQ.type === "choice" &&
          currentQ.options &&
          isCauseQuestion &&
          !causeAnswered && (
            <QuestionCard
              question={t(lang, currentQ.questionKey)}
              lang={lang}
              optionsText={getOptionsText(currentQ)}
            >
              <div className="grid grid-cols-2 gap-4">
                {currentQ.options.map((opt) => (
                  <button
                    type="button"
                    key={opt.key}
                    onClick={() => handleAnswer(currentQ.key, opt.key)}
                    className="min-h-[64px] rounded-2xl bg-secondary border border-border text-foreground font-semibold text-base px-3 py-3 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all active:scale-95"
                  >
                    {t(lang, opt.labelKey)}
                  </button>
                ))}
              </div>
            </QuestionCard>
          )}

        {/* "Other" cause + Did Anything Happen Today inline fields */}
        {isCauseQuestion && causeAnswered && !showDidAnything && (
          <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 mb-5">
            <p className="font-semibold text-foreground text-base mb-4">
              {t(lang, "cause_question")}:{" "}
              <span className="text-primary">
                {t(lang, `cause_${selectedCause}`)}
              </span>
            </p>
            {selectedCause === "other" && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <label
                    className="font-semibold text-foreground text-sm"
                    htmlFor="other-cause-input"
                  >
                    {t(lang, "other_cause_label")}
                  </label>
                  {SR && (
                    <button
                      type="button"
                      data-ocid="symptoms.other_cause_mic.button"
                      onClick={() => startVoice("other")}
                      disabled={listeningFor !== null}
                      className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all ${
                        listeningFor === "other"
                          ? "bg-red-100 text-red-600 animate-pulse"
                          : "bg-secondary text-primary hover:bg-primary hover:text-primary-foreground"
                      }`}
                      aria-label="Voice input for cause"
                    >
                      <MicIcon />
                      <span>
                        {listeningFor === "other"
                          ? t(lang, "listening")
                          : t(lang, "voice_input")}
                      </span>
                    </button>
                  )}
                </div>
                <textarea
                  id="other-cause-input"
                  data-ocid="symptoms.other_cause.textarea"
                  value={otherCauseText}
                  onChange={(e) => setOtherCauseText(e.target.value)}
                  placeholder={t(lang, "other_cause_placeholder")}
                  rows={4}
                  className="w-full rounded-2xl border border-border bg-background text-foreground text-base p-4 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground"
                />
              </div>
            )}
            <button
              type="button"
              data-ocid="symptoms.cause_next.button"
              onClick={advanceFromCause}
              className="w-full h-14 rounded-full bg-primary text-primary-foreground font-bold text-base hover:bg-primary/90 transition-all active:scale-95"
            >
              {t(lang, "next")}
            </button>
          </div>
        )}

        {isCauseQuestion && causeAnswered && showDidAnything && (
          <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 mb-5">
            <div className="flex items-center justify-between mb-2">
              <label
                className="font-semibold text-foreground text-base"
                htmlFor="did-anything-input"
              >
                {t(lang, "did_anything_today_label")}
              </label>
              {SR && (
                <button
                  type="button"
                  data-ocid="symptoms.did_anything_mic.button"
                  onClick={() => startVoice("today")}
                  disabled={listeningFor !== null}
                  className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all ${
                    listeningFor === "today"
                      ? "bg-red-100 text-red-600 animate-pulse"
                      : "bg-secondary text-primary hover:bg-primary hover:text-primary-foreground"
                  }`}
                  aria-label="Voice input for today's events"
                >
                  <MicIcon />
                  <span>
                    {listeningFor === "today"
                      ? t(lang, "listening")
                      : t(lang, "voice_input")}
                  </span>
                </button>
              )}
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              {t(lang, "did_anything_today_hint")}
            </p>
            <textarea
              id="did-anything-input"
              data-ocid="symptoms.did_anything.textarea"
              value={didAnythingText}
              onChange={(e) => setDidAnythingText(e.target.value)}
              placeholder={t(lang, "did_anything_today_placeholder")}
              rows={4}
              className="w-full rounded-2xl border border-border bg-background text-foreground text-base p-4 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground mb-4"
            />
            <button
              type="button"
              data-ocid="symptoms.did_anything_continue.button"
              onClick={advanceFromDidAnything}
              className="w-full h-14 rounded-full bg-primary text-primary-foreground font-bold text-base hover:bg-primary/90 transition-all active:scale-95"
            >
              {t(lang, "continue_btn")}
            </button>
          </div>
        )}

        {currentQ.type === "choice" && currentQ.options && !isCauseQuestion && (
          <QuestionCard
            question={t(lang, currentQ.questionKey)}
            lang={lang}
            optionsText={getOptionsText(currentQ)}
          >
            <div className="grid grid-cols-2 gap-4">
              {currentQ.options.map((opt) => (
                <button
                  type="button"
                  key={opt.key}
                  onClick={() => handleAnswer(currentQ.key, opt.key)}
                  className="min-h-[64px] rounded-2xl bg-secondary border border-border text-foreground font-semibold text-base px-3 py-3 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all active:scale-95"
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
