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
  ageRange?: string;
}

export interface TriageResult {
  zone: "red" | "yellow" | "green";
  explanation: string;
  advice: string[];
}

const ELDERLY_AGE_KEYS = ["70plus", "65_74", "75_84", "85plus"];

function getSymptom(symptoms: [string, string][], key: string): string {
  return symptoms.find(([k]) => k === key)?.[1] ?? "";
}

export function calculateTriage(input: TriageInput): TriageResult {
  const { redFlags, symptoms, vitals, medicalHistory, bodyPart, ageRange } =
    input;

  const isElderly = !!ageRange && ELDERLY_AGE_KEYS.includes(ageRange);

  const pain = Number.parseInt(getSymptom(symptoms, "pain_scale") || "0", 10);
  const movement = getSymptom(symptoms, "movement");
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

  // A "concerning other symptom" means the user answered yes to at least one
  // body-part-specific question (swelling, numbness, stiffness, etc.).
  // We derive this by checking all symptom answers (excluding universal questions)
  // for at least one "yes".
  const universalKeys = new Set(["pain_scale", "movement", "cause"]);
  const hasBodyPartConcern = symptoms.some(
    ([k, v]) => !universalKeys.has(k) && v === "yes",
  );

  const reasons: string[] = [];

  // ── RED ZONE ─────────────────────────────────────────────────────────────
  if (redFlags.length > 0) {
    return {
      zone: "red",
      explanation: `You reported emergency warning signs: ${redFlags.join(", ")}. Immediate medical attention is needed.`,
      advice: [
        "Call 911 or go to the emergency room immediately.",
        "Do not drive yourself. Ask someone to take you or call an ambulance.",
        "Stay calm and do not eat or drink anything.",
        "If alone, unlock your door and call for help.",
      ],
    };
  }

  // Severe pain + completely unable to move → red (regardless of age)
  if (pain >= 9 && movement === "no" && hasBodyPartConcern) {
    reasons.push(
      `severe pain (${pain}/10) with no movement and other concerning symptoms`,
    );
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
      explanation: `Based on your answers, immediate medical attention is needed. Reasons: ${reasons.join("; ")}.`,
      advice: [
        "Go to the emergency room right away.",
        "Call 911 if you cannot get there on your own.",
        "Tell the ER staff your symptoms immediately.",
        "Do not wait to see if it gets better.",
      ],
    };
  }

  // ── YELLOW ZONE ──────────────────────────────────────────────────────────
  // Yellow requires pain PLUS at least one other real concern.
  // High pain alone (with no body-part symptoms, full movement, normal vitals) = Green.
  const hasVitalConcern =
    vitals.temperature === "temp_high_fever" ||
    vitals.heartRate === "hr_fast" ||
    vitals.heartRate === "hr_slow" ||
    vitals.bloodPressure === "bp_high";

  const hasMovementLimitation = movement === "little" || movement === "no";

  // True if there is at least one concrete concern beyond pain level alone
  const hasConcurrentConcern =
    hasBodyPartConcern ||
    hasMovementLimitation ||
    swellingBruising ||
    hasVitalConcern ||
    vitals.temperature === "temp_low_fever" ||
    ((hasHeartCondition || hasDiabetes) && pain >= 4);

  const yellowReasons: string[] = [];

  // Pain 8+ AND at least one other concern
  if (pain >= 8 && hasConcurrentConcern) {
    yellowReasons.push(`high pain (${pain}/10) with other concerns`);
  }
  // Moderate pain (5–7) AND multiple concerns
  else if (pain >= 5 && hasConcurrentConcern) {
    yellowReasons.push(`moderate to high pain (${pain}/10)`);
  }

  if (hasMovementLimitation && hasConcurrentConcern) {
    if (movement === "little") yellowReasons.push("limited movement");
    else if (movement === "no")
      yellowReasons.push("significant movement limitation");
  }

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

  // Deduplicate reasons
  const uniqueYellowReasons = [...new Set(yellowReasons)];

  if (uniqueYellowReasons.length > 0) {
    // NOTE: Elderly patients are NOT automatically bumped to Red from Yellow.
    // Yellow is still appropriate for elderly when that is the best option.
    // Only Green is bumped to Yellow for elderly.
    const elderlyNote = isElderly
      ? " As an older adult, it is a good idea to get checked sooner rather than later, as older adults can experience pain differently."
      : "";
    return {
      zone: "yellow",
      explanation: `Your symptoms suggest it would be helpful to get checked soon. Reasons: ${uniqueYellowReasons.join("; ")}.${elderlyNote}`,
      advice: [
        "Consider a walk-in clinic or virtual care.",
        "A pharmacist can also help assess whether you need further care.",
        "You may also book an appointment with your family doctor if you feel that is right for you.",
        "Watch for any worsening symptoms.",
      ],
    };
  }

  // ── GREEN ZONE ───────────────────────────────────────────────────────────
  // Elderly bump: Green -> Yellow (gentle, not alarming)
  if (isElderly) {
    return {
      zone: "yellow",
      explanation: `Your symptoms appear manageable. As an older adult, it can be helpful to check in with a care provider, since older adults often experience pain a little differently. Pain level: ${pain}/10.`,
      advice: [
        "Consider a walk-in clinic or virtual care.",
        "A pharmacist can also give you guidance.",
        "Rest and monitor your symptoms closely.",
        "If symptoms get worse, seek medical evaluation.",
      ],
    };
  }

  return {
    zone: "green",
    explanation: `Your symptoms appear manageable at home right now. Pain level: ${pain}/10. You answered no to the specific symptom questions, which suggests no immediate concerns beyond the pain itself.`,
    advice: [
      "Rest and take it easy.",
      "Use ice or heat on the sore area (15 to 20 minutes at a time).",
      "Take over-the-counter pain relief if needed.",
      "Stay hydrated and eat well.",
      "If symptoms get worse or do not improve in 2 days, consider seeing a care provider.",
    ],
  };
}
