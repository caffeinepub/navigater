import type React from "react";
import { TTSButton } from "./TTSButton";
import { VoiceInputButton } from "./VoiceInputButton";

interface Props {
  question: string;
  hint?: string;
  lang: string;
  children: React.ReactNode;
  autoSpeak?: boolean;
  onVoiceResult?: (text: string) => void;
  listenLabel?: string;
  optionsText?: string;
}

export function QuestionCard({
  question,
  hint,
  lang,
  children,
  autoSpeak: _autoSpeak,
  onVoiceResult,
  listenLabel,
  optionsText,
}: Props) {
  const ttsTexts = optionsText ? [question, optionsText] : [question];

  return (
    <div className="bg-card rounded-2xl shadow-card p-6 mb-5 border border-border/50">
      {/* TTS button at the very top */}
      <div className="flex items-center justify-between mb-3">
        <TTSButton texts={ttsTexts} lang={lang} />
        {onVoiceResult && (
          <VoiceInputButton
            lang={lang}
            onResult={onVoiceResult}
            listenLabel={listenLabel}
          />
        )}
      </div>

      {/* Question */}
      <h2 className="text-xl font-bold text-foreground leading-snug mb-2">
        {question}
      </h2>

      {hint && <p className="text-sm text-muted-foreground mb-4">{hint}</p>}

      <div>{children}</div>
    </div>
  );
}
