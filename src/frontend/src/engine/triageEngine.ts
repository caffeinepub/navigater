export interface TriageInput {
  redFlags: string[];
  symptoms: [string, string][];
  vitals: {
    bloodPressure: string;
    heartRate: string;
    breathingRate: string;
    temperature: string;
  };
  medicalHistory: {
    conditions: string[];
    medications: string[];
    allergies: string[];
    pastProcedures: string[];
  };
  bodyPart: string;
}

export interface TriageResult {
  zone: "red" | "yellow" | "green";
  explanation: string;
  advice: string[];
}

function getSymptom(symptoms: [string, string][], key: string): string {
  return symptoms.find(([k]) => k === key)?.[1] ?? "";
}

export function calculateTriage(input: TriageInput): TriageResult {
  const { redFlags, symptoms, vitals, medicalHistory, bodyPart } = input;

  const pain = Number.parseInt(getSymptom(symptoms, "pain_scale") || "0", 10);
  const movement = getSymptom(symptoms, "movement");
  // cause is available for future use
  const confused = getSymptom(symptoms, "feel_confused") === "yes";
  const neckStiff = getSymptom(symptoms, "neck_stiff") === "yes";
  const chestTight = getSymptom(symptoms, "chest_tight") === "yes";
  const painSpreading = getSymptom(symptoms, "pain_spreading") === "yes";
  const painSudden = getSymptom(symptoms, "pain_sudden") === "yes";
  const troubleBreathing = getSymptom(symptoms, "trouble_breathing") === "yes";
  const swellingBruising = getSymptom(symptoms, "swelling_bruising") === "yes";

  const hasHeartCondition =
    medicalHistory.conditions.includes("Heart Problems");
  const hasDiabetes = medicalHistory.conditions.includes("Diabetes");
  const onBloodThinners = medicalHistory.medications.includes("Blood Thinners");

  const reasons: string[] = [];

  // RED ZONE checks
  if (redFlags.length > 0) {
    return {
      zone: "red",
      explanation: `You reported emergency warning signs: ${redFlags.join(", ")}. You need immediate medical attention.`,
      advice: [
        "Call 911 or go to the emergency room immediately.",
        "Do not drive yourself — ask someone to take you or call an ambulance.",
        "Stay calm and do not eat or drink anything.",
        "If alone, unlock your door and call for help.",
      ],
    };
  }

  if (pain >= 8 && movement === "no") {
    reasons.push(`severe pain (${pain}/10) with no movement`);
  }

  if (bodyPart === "chest" && chestTight && painSpreading && painSudden) {
    reasons.push("chest tightness with spreading pain that started suddenly");
  }

  if (neckStiff && getSymptom(symptoms, "have_fever") === "yes") {
    reasons.push("stiff neck with fever (possible serious infection)");
  }

  if (confused) {
    reasons.push("confusion");
  }

  if (troubleBreathing) {
    reasons.push("trouble breathing");
  }

  if (onBloodThinners && getSymptom(symptoms, "bleeding") === "yes") {
    reasons.push("bleeding while on blood thinners");
  }

  if (reasons.length > 0) {
    return {
      zone: "red",
      explanation: `Based on your answers, you need emergency care. Reasons: ${reasons.join("; ")}.`,
      advice: [
        "Go to the emergency room right away.",
        "Call 911 if you cannot get there on your own.",
        "Tell the ER staff your symptoms immediately.",
        "Do not wait to see if it gets better.",
      ],
    };
  }

  // YELLOW ZONE checks
  // Pain alone only triggers Yellow if high (>=8) or combined with another concern.
  // Mild/moderate pain with no other issues and no specific cause = Green.
  const hasOtherConcern =
    movement === "little" ||
    movement === "no" ||
    swellingBruising ||
    vitals.temperature === "temp_high_fever" ||
    vitals.temperature === "temp_low_fever" ||
    vitals.heartRate === "hr_fast" ||
    vitals.heartRate === "hr_slow" ||
    vitals.bloodPressure === "bp_high";

  const yellowReasons: string[] = [];

  // Pain triggers Yellow only if >= 8, or if 5-7 combined with another concern
  if (pain >= 8) yellowReasons.push(`high pain (${pain}/10)`);
  else if (pain >= 5 && hasOtherConcern)
    yellowReasons.push(`moderate to high pain (${pain}/10)`);

  if (movement === "little") yellowReasons.push("limited movement");
  if (movement === "no" && pain < 8) yellowReasons.push("no movement");
  if (vitals.temperature === "temp_high_fever")
    yellowReasons.push("high fever");
  if (vitals.heartRate === "hr_fast") yellowReasons.push("fast heart rate");
  if (vitals.heartRate === "hr_slow") yellowReasons.push("slow heart rate");
  if (vitals.bloodPressure === "bp_high")
    yellowReasons.push("high blood pressure");
  if ((hasHeartCondition || hasDiabetes) && pain >= 4)
    yellowReasons.push("existing health conditions with pain");
  if (vitals.temperature === "temp_low_fever" && pain >= 4)
    yellowReasons.push("fever with pain");
  if (swellingBruising && pain >= 5)
    yellowReasons.push("swelling or bruising with significant pain");

  if (yellowReasons.length > 0) {
    return {
      zone: "yellow",
      explanation: `Your symptoms suggest you need medical attention and evaluation soon. Reasons: ${yellowReasons.join("; ")}.`,
      advice: [
        "Go to a walk-in clinic or urgent care today.",
        "If you cannot get to a clinic, seek medical evaluation.",
        "Watch for any worsening symptoms.",
        "Take over-the-counter pain relief if needed and if safe for you.",
        "Do not ignore these symptoms.",
      ],
    };
  }

  // GREEN ZONE
  return {
    zone: "green",
    explanation: `Your symptoms appear manageable at home right now. Pain level: ${pain}/10. You can monitor your symptoms and try self-care.`,
    advice: [
      "Rest and take it easy.",
      "Use ice or heat on the sore area (15-20 minutes at a time).",
      "Take over-the-counter pain relief if needed.",
      "Stay hydrated and eat well.",
      "If symptoms get worse or do not improve in 2 days, seek medical attention.",
    ],
  };
}
