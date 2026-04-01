import type React from "react";
import { createContext, useContext, useState } from "react";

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
  triageResult: {
    zone: "red" | "yellow" | "green";
    explanation: string;
    advice: string[];
  } | null;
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
  triageResult: null,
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
  setTriageResult: (r: TriageState["triageResult"]) => void;
  resetSession: () => void;
}

const TriageContext = createContext<TriageContextType | null>(null);

export function TriageProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TriageState>(defaultState);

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
        setTriageResult: (triageResult) => update({ triageResult }),
        resetSession: () => setState(defaultState),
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
