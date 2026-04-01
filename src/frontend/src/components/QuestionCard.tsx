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
  const ttsText = optionsText ? `${question}. ${optionsText}` : question;

  return (
    <div className="bg-card rounded-2xl shadow-card p-6 mb-4 border border-border/50">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h2 className="text-xl font-bold text-foreground leading-snug flex-1">
          {question}
        </h2>
        <div className="flex items-center gap-1 flex-shrink-0">
          <TTSButton text={ttsText} lang={lang} />
          {onVoiceResult && (
            <VoiceInputButton
              lang={lang}
              onResult={onVoiceResult}
              listenLabel={listenLabel}
            />
          )}
        </div>
      </div>
      {hint && <p className="text-xs text-muted-foreground mb-3">{hint}</p>}
      <div>{children}</div>
    </div>
  );
}
