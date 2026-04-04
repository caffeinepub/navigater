import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ProgressStepper } from "../components/ProgressStepper";
import { TTSButton } from "../components/TTSButton";
import { useTriage } from "../context/TriageContext";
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

export function SymptomDescriptionPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bodyPart = searchParams.get("bodyPart") ?? "";
  const { state, setSymptomDescription } = useTriage();
  const lang = state.language;

  const [symptomText, setSymptomText] = useState(
    state.symptomDescription ?? "",
  );
  const [listeningField, setListeningField] = useState<"symptom" | null>(null);

  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  const SR = w.SpeechRecognition || w.webkitSpeechRecognition;

  const startListening = () => {
    if (!SR) return;
    const recognition = new SR();
    recognition.lang = LANG_CODES[lang] ?? "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListeningField("symptom");
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setSymptomText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setListeningField(null);
    };
    recognition.onerror = () => setListeningField(null);
    recognition.onend = () => setListeningField(null);
    recognition.start();
  };

  const handleContinue = () => {
    setSymptomDescription(symptomText.trim());
    navigate(`/symptoms/${bodyPart}`);
  };

  const handleSkip = () => {
    navigate(`/symptoms/${bodyPart}`);
  };

  const pageTexts = [
    t(lang, "symptom_desc_title"),
    t(lang, "symptom_desc_label"),
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={4} />
      <div className="px-5 pb-10 max-w-xl mx-auto w-full">
        {/* TTS at very top */}
        <div className="mt-6 mb-4">
          <TTSButton texts={pageTexts} lang={lang} className="mb-3" />
          <h1 className="text-2xl font-extrabold text-foreground">
            {t(lang, "symptom_desc_title")}
          </h1>
        </div>

        {/* Symptom description field */}
        <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <label
              className="font-semibold text-foreground text-base"
              htmlFor="symptom-input"
            >
              {t(lang, "symptom_desc_label")}
            </label>
            {SR && (
              <button
                type="button"
                data-ocid="symptom_desc.mic.button"
                onClick={startListening}
                disabled={listeningField !== null}
                className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all ${
                  listeningField === "symptom"
                    ? "bg-red-100 text-red-600 animate-pulse"
                    : "bg-secondary text-primary hover:bg-primary hover:text-primary-foreground"
                }`}
                aria-label="Voice input for symptoms"
              >
                <MicIcon />
                <span>
                  {listeningField === "symptom"
                    ? t(lang, "listening")
                    : t(lang, "voice_input")}
                </span>
              </button>
            )}
          </div>
          <textarea
            id="symptom-input"
            data-ocid="symptom_desc.textarea"
            value={symptomText}
            onChange={(e) => setSymptomText(e.target.value)}
            placeholder={t(lang, "symptom_desc_placeholder")}
            rows={6}
            className="w-full rounded-2xl border border-border bg-background text-foreground text-base p-4 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground"
          />
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-4">
          <button
            type="button"
            data-ocid="symptom_desc.continue.button"
            onClick={handleContinue}
            className="w-full h-16 rounded-full bg-primary text-primary-foreground font-bold text-base hover:bg-primary/90 transition-all active:scale-95 shadow-md"
          >
            {t(lang, "continue_btn")}
          </button>
          <button
            type="button"
            data-ocid="symptom_desc.skip.button"
            onClick={handleSkip}
            className="w-full h-14 rounded-full border border-border bg-transparent text-muted-foreground font-medium text-base hover:bg-secondary hover:text-foreground transition-all active:scale-95"
          >
            {t(lang, "skip_btn")}
          </button>
        </div>
      </div>
    </div>
  );
}
