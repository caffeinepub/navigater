import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";

export type FontSize = "normal" | "large" | "xlarge";

export interface TriageState {
  language: string;
  isGuest: boolean;
  sessionId: string | null;
  personalInfo: { ageRange: string; gender: string; location: string };
  medicalHistory: {
    conditions: string[];
    medications: string[];
    allergies: string[];
    pastProcedures: string[];
  };
  vitals: {
    bloodPressure: string;
    heartRate: string;
    breathingRate: string;
    temperature: string;
  };
  redFlags: string[];
  bodyPart: string;
  symptoms: [string, string][];
  symptomDescription?: string;
  additionalInfo?: string;
  otherCauseDescription?: string;
  didAnythingHappenToday?: string;
  triageResult: {
    zone: "red" | "yellow" | "green";
    explanation: string;
    advice: string[];
  } | null;
  fontSize: FontSize;
}

const defaultState: TriageState = {
  language: "en",
  isGuest: true,
  sessionId: null,
  personalInfo: { ageRange: "", gender: "", location: "" },
  medicalHistory: {
    conditions: [],
    medications: [],
    allergies: [],
    pastProcedures: [],
  },
  vitals: {
    bloodPressure: "",
    heartRate: "",
    breathingRate: "",
    temperature: "",
  },
  redFlags: [],
  bodyPart: "",
  symptoms: [],
  symptomDescription: "",
  additionalInfo: "",
  otherCauseDescription: "",
  didAnythingHappenToday: "",
  triageResult: null,
  fontSize: "normal",
};

interface TriageContextType {
  state: TriageState;
  setLanguage: (lang: string) => void;
  setIsGuest: (v: boolean) => void;
  setSessionId: (id: string | null) => void;
  setPersonalInfo: (info: Partial<TriageState["personalInfo"]>) => void;
  setMedicalHistory: (h: Partial<TriageState["medicalHistory"]>) => void;
  setVitals: (v: Partial<TriageState["vitals"]>) => void;
  setRedFlags: (flags: string[]) => void;
  setBodyPart: (bp: string) => void;
  setSymptoms: (s: [string, string][]) => void;
  addSymptom: (key: string, value: string) => void;
  setSymptomDescription: (v: string) => void;
  setAdditionalInfo: (v: string) => void;
  setOtherCauseDescription: (v: string) => void;
  setDidAnythingHappenToday: (v: string) => void;
  setTriageResult: (r: TriageState["triageResult"]) => void;
  setFontSize: (size: FontSize) => void;
  resetSession: () => void;
}

const TriageContext = createContext<TriageContextType | null>(null);

// Apply font size class to root element
function applyFontSize(size: FontSize) {
  const root = document.documentElement;
  root.classList.remove(
    "font-size-normal",
    "font-size-large",
    "font-size-xlarge",
  );
  root.classList.add(`font-size-${size}`);
}

export function TriageProvider({ children }: { children: React.ReactNode }) {
  const saved =
    typeof window !== "undefined"
      ? localStorage.getItem("navigatER_fontSize")
      : null;
  const initFontSize: FontSize = (saved as FontSize) ?? "normal";

  const [state, setState] = useState<TriageState>({
    ...defaultState,
    fontSize: initFontSize,
  });

  useEffect(() => {
    applyFontSize(state.fontSize);
  }, [state.fontSize]);

  const update = (partial: Partial<TriageState>) =>
    setState((s) => ({ ...s, ...partial }));

  return (
    <TriageContext.Provider
      value={{
        state,
        setLanguage: (language) => update({ language }),
        setIsGuest: (isGuest) => update({ isGuest }),
        setSessionId: (sessionId) => update({ sessionId }),
        setPersonalInfo: (info) =>
          update({ personalInfo: { ...state.personalInfo, ...info } }),
        setMedicalHistory: (h) =>
          update({ medicalHistory: { ...state.medicalHistory, ...h } }),
        setVitals: (v) => update({ vitals: { ...state.vitals, ...v } }),
        setRedFlags: (redFlags) => update({ redFlags }),
        setBodyPart: (bodyPart) => update({ bodyPart }),
        setSymptoms: (symptoms) => update({ symptoms }),
        addSymptom: (key, value) =>
          setState((s) => ({
            ...s,
            symptoms: [...s.symptoms.filter(([k]) => k !== key), [key, value]],
          })),
        setSymptomDescription: (symptomDescription) =>
          update({ symptomDescription }),
        setAdditionalInfo: (additionalInfo) => update({ additionalInfo }),
        setOtherCauseDescription: (otherCauseDescription) =>
          update({ otherCauseDescription }),
        setDidAnythingHappenToday: (didAnythingHappenToday) =>
          update({ didAnythingHappenToday }),
        setTriageResult: (triageResult) => update({ triageResult }),
        setFontSize: (fontSize) => {
          localStorage.setItem("navigatER_fontSize", fontSize);
          update({ fontSize });
        },
        resetSession: () =>
          setState({ ...defaultState, fontSize: state.fontSize }),
      }}
    >
      {children}
    </TriageContext.Provider>
  );
}

export function useTriage() {
  const ctx = useContext(TriageContext);
  if (!ctx) throw new Error("useTriage must be used within TriageProvider");
  return ctx;
}
