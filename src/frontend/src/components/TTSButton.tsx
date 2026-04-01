import { useState } from "react";
import { LANG_CODES } from "../translations";

interface Props {
  text: string;
  lang: string;
  className?: string;
}

export function TTSButton({ text, lang, className = "" }: Props) {
  const [speaking, setSpeaking] = useState(false);

  const speak = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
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
      className={`p-2 rounded-full transition-all ${speaking ? "bg-[#79CDB7] text-white" : "bg-[#E7F6F1] text-[#79CDB7] hover:bg-[#79CDB7] hover:text-white"} ${className}`}
      title="Read aloud"
      aria-label="Read question aloud"
    >
      {speaking ? "🔊" : "🔈"}
    </button>
  );
}
