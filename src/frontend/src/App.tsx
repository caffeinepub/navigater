import { BrowserRouter, Route, Routes } from "react-router-dom";
import { TriageProvider, useTriage } from "./context/TriageContext";
import { BasicInfoPage } from "./pages/BasicInfoPage";
import { BodySelectPage } from "./pages/BodySelectPage";
import { LandingPage } from "./pages/LandingPage";
import { MedicalHistoryPage } from "./pages/MedicalHistoryPage";
import { ResultPage } from "./pages/ResultPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SymptomDescriptionPage } from "./pages/SymptomDescriptionPage";
import { SymptomsPage } from "./pages/SymptomsPage";
import { VitalsPage } from "./pages/VitalsPage";

function AppRoutes() {
  const { state } = useTriage();
  const isRTL = state.language === "ar";

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="font-sans">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/basic-info" element={<BasicInfoPage />} />
        <Route path="/medical-history" element={<MedicalHistoryPage />} />
        <Route path="/vitals" element={<VitalsPage />} />
        <Route path="/body-select" element={<BodySelectPage />} />
        <Route
          path="/symptom-description"
          element={<SymptomDescriptionPage />}
        />
        <Route path="/symptoms/:bodyPart" element={<SymptomsPage />} />
        <Route path="/result" element={<ResultPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <TriageProvider>
        <AppRoutes />
      </TriageProvider>
    </BrowserRouter>
  );
}
