import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProgressStepper } from "../components/ProgressStepper";
import { QuestionCard } from "../components/QuestionCard";
import { useTriage } from "../context/TriageContext";
import { t } from "../translations";

export function MedicalHistoryPage() {
  const navigate = useNavigate();
  const { state, setMedicalHistory } = useTriage();
  const lang = state.language;
  const [section, setSection] = useState(0);
  const [conditions, setConditions] = useState<string[]>([]);
  const [medications, setMedications] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [procedures, setProcedures] = useState<string[]>([]);

  const toggle = (
    list: string[],
    setList: (v: string[]) => void,
    val: string,
  ) => {
    setList(
      list.includes(val) ? list.filter((x) => x !== val) : [...list, val],
    );
  };

  const MultiSelect = ({
    items,
    selected,
    onToggle,
  }: {
    items: { key: string; label: string }[];
    selected: string[];
    onToggle: (k: string) => void;
  }) => (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item) => (
        <button
          type="button"
          key={item.key}
          onClick={() => onToggle(item.key)}
          className={`min-h-[52px] rounded-xl border font-medium text-sm px-3 py-2 transition-all active:scale-95 ${
            selected.includes(item.key)
              ? "bg-primary border-primary text-primary-foreground shadow-md"
              : "bg-card border-border text-foreground hover:border-primary/50 hover:bg-accent"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  const conditionItems = [
    { key: "Diabetes", label: t(lang, "condition_diabetes") },
    { key: "Asthma", label: t(lang, "condition_asthma") },
    { key: "Heart Problems", label: t(lang, "condition_heart") },
    { key: "High Blood Pressure", label: t(lang, "condition_bp") },
    { key: "Kidney Disease", label: t(lang, "condition_kidney") },
    { key: "Cancer", label: t(lang, "condition_cancer") },
    { key: "Mental Health Condition", label: t(lang, "condition_mental") },
    { key: "none", label: t(lang, "condition_none") },
  ];

  const medicationItems = [
    { key: "Blood Thinners", label: t(lang, "med_blood_thinners") },
    { key: "Insulin", label: t(lang, "med_insulin") },
    { key: "Heart Medication", label: t(lang, "med_heart") },
    { key: "Inhaler", label: t(lang, "med_inhaler") },
    { key: "Pain Medication", label: t(lang, "med_pain") },
    { key: "none", label: t(lang, "med_none") },
  ];

  const allergyItems = [
    { key: "Penicillin", label: t(lang, "allergy_penicillin") },
    { key: "Aspirin", label: t(lang, "allergy_aspirin") },
    { key: "Latex", label: t(lang, "allergy_latex") },
    { key: "Food Allergies", label: t(lang, "allergy_food") },
    { key: "none", label: t(lang, "allergy_none") },
  ];

  const procedureItems = [
    { key: "Heart Surgery", label: t(lang, "proc_heart") },
    { key: "Back Surgery", label: t(lang, "proc_back") },
    { key: "Joint Replacement", label: t(lang, "proc_joint") },
    { key: "none", label: t(lang, "proc_none") },
  ];

  const continueSection = () => {
    if (section < 3) {
      setSection(section + 1);
    } else {
      setMedicalHistory({
        conditions: conditions.filter((x) => x !== "none"),
        medications: medications.filter((x) => x !== "none"),
        allergies: allergies.filter((x) => x !== "none"),
        pastProcedures: procedures.filter((x) => x !== "none"),
      });
      navigate("/vitals");
    }
  };

  const sections = [
    {
      question: t(lang, "conditions_question"),
      items: conditionItems,
      selected: conditions,
      onToggle: (k: string) => toggle(conditions, setConditions, k),
    },
    {
      question: t(lang, "medications_question"),
      items: medicationItems,
      selected: medications,
      onToggle: (k: string) => toggle(medications, setMedications, k),
    },
    {
      question: t(lang, "allergies_question"),
      items: allergyItems,
      selected: allergies,
      onToggle: (k: string) => toggle(allergies, setAllergies, k),
    },
    {
      question: t(lang, "procedures_question"),
      items: procedureItems,
      selected: procedures,
      onToggle: (k: string) => toggle(procedures, setProcedures, k),
    },
  ];

  const current = sections[section];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={3} />
      <div className="px-5 pb-8 max-w-xl mx-auto w-full">
        <h1 className="text-2xl font-extrabold text-foreground mt-6 mb-1 text-center">
          {t(lang, "page_medical_history")}
        </h1>
        <p className="text-xs text-muted-foreground text-center mb-4">
          {t(lang, "select_all_that_apply")}
        </p>

        {/* Sub-progress dots */}
        <div className="flex justify-center gap-2 mb-5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i < section
                  ? "bg-primary w-8"
                  : i === section
                    ? "bg-primary w-10"
                    : "bg-muted w-8"
              }`}
            />
          ))}
        </div>

        <QuestionCard question={current.question} lang={lang}>
          <MultiSelect
            items={current.items}
            selected={current.selected}
            onToggle={current.onToggle}
          />
        </QuestionCard>

        <div className="flex gap-3 mt-2">
          {section > 0 && (
            <button
              type="button"
              onClick={() => setSection(section - 1)}
              className="flex-1 h-12 rounded-full border border-primary text-primary font-bold hover:bg-secondary transition-all"
            >
              {t(lang, "back")}
            </button>
          )}
          <button
            type="button"
            onClick={continueSection}
            className="flex-1 h-12 rounded-full bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all active:scale-95"
          >
            {section < 3 ? t(lang, "next") : t(lang, "continue_btn")}
          </button>
        </div>
      </div>
    </div>
  );
}
