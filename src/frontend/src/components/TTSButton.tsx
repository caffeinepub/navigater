import { useState } from "react";
import { LANG_CODES } from "../translations";

interface Props {
  texts: string[];
  lang: string;
  className?: string;
  onStop?: () => void;
}

function SpeakerIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
      role="img"
      aria-label={active ? "Stop reading" : "Read page"}
    >
      <title>{active ? "Stop reading" : "Read page"}</title>
      {active ? (
        // Stop icon — square
        <rect x="5" y="5" width="14" height="14" rx="2" />
      ) : (
        // Speaker icon
        <>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </>
      )}
    </svg>
  );
}

export function TTSButton({ texts, lang, className = "", onStop }: Props) {
  const [speaking, setSpeaking] = useState(false);

  const speak = () => {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      onStop?.();
      return;
    }
    window.speechSynthesis.cancel();
    const combined = texts.filter(Boolean).join(". ");
    const utter = new SpeechSynthesisUtterance(combined);
    utter.lang = LANG_CODES[lang] ?? "en-US";
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  if (!("speechSynthesis" in window)) return null;

  return (
    <button
      type="button"
      onClick={speak}
      data-ocid="tts.read_page.button"
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold transition-all ${
        speaking
          ? "bg-primary text-primary-foreground shadow-md"
          : "bg-secondary text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground"
      } ${className}`}
      title={speaking ? "Stop reading" : "Read page aloud"}
      aria-label={speaking ? "Stop reading" : "Read page aloud"}
    >
      <SpeakerIcon active={speaking} />
      <span>{speaking ? "Stop" : "Read page"}</span>
    </button>
  );
}
