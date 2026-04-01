import { useState } from "react";
import { LANG_CODES } from "../translations";

interface Props {
  lang: string;
  onResult: (text: string) => void;
  listenLabel?: string;
}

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

export function VoiceInputButton({
  lang,
  onResult,
  listenLabel = "Listening...",
}: Props) {
  const [listening, setListening] = useState(false);

  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  const SR = w.SpeechRecognition || w.webkitSpeechRecognition;

  if (!SR) return null;

  const startListening = () => {
    const recognition = new SR();
    recognition.lang = LANG_CODES[lang] ?? "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onresult = (e) => {
      setListening(false);
      onResult(e.results[0][0].transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <button
      type="button"
      onClick={startListening}
      disabled={listening}
      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
        listening
          ? "bg-red-100 text-red-600 animate-pulse"
          : "bg-[#E7F6F1] text-[#79CDB7] hover:bg-[#79CDB7] hover:text-white"
      }`}
      aria-label="Voice input"
    >
      {listening ? `🎙️ ${listenLabel}` : "🎙️"}
    </button>
  );
}
