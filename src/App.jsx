import { useState, useMemo, useCallback } from "react";
import {
  User, Users, DollarSign, Home, FileText, CheckCircle2,
  ChevronRight, ChevronLeft, Shield, Check, PenTool, Send,
  ClipboardList
} from "lucide-react";
import { PROGRAMS, INITIAL_DATA } from "./constants";
import { sumIncome, fmtCurrency, pctFPL, getHHSize } from "./utils";
import { checkEligibility } from "./engine/eligibility";
import { EligibilitySidebar } from "./components/EligibilitySidebar";
import {
  PersonalSection, HouseholdSection, IncomeSection,
  HousingSection, AdditionalSection, ResultsSection,
  DocumentsSection, FormCarousel, SubmittedSection
} from "./steps";

const STEPS = [
  { id: "personal", label: "Applicant", icon: User, phase: "Intake" },
  { id: "household", label: "Household", icon: Users, phase: "Intake" },
  { id: "income", label: "Income", icon: DollarSign, phase: "Intake" },
  { id: "housing", label: "Housing", icon: Home, phase: "Intake" },
  { id: "additional", label: "Additional", icon: FileText, phase: "Intake" },
  { id: "results", label: "Results", icon: CheckCircle2, phase: "Results" },
  { id: "documents", label: "Documents", icon: ClipboardList, phase: "Apply" },
  { id: "application", label: "Sign & Submit", icon: PenTool, phase: "Apply" },
  { id: "submitted", label: "Next Steps", icon: Send, phase: "Done" },
];

const PHASES = ["Intake", "Results", "Apply", "Done"];

const DEMO_DATA = {
  firstName: "Maria", lastName: "Garcia", middleName: "L", dob: "1990-03-15",
  ssn: "123-45-6789", gender: "female", citizenship: "us_citizen",
  maritalStatus: "Single", filingStatus: "head_of_household", language: "Spanish",
  street: "1234 S Main St", unit: "Apt 4B", city: "Los Angeles",
  state: "CA", zip: "90011", county: "Los Angeles",
  phone: "(213) 555-0147", email: "maria.garcia@email.com",
  householdMembers: [
    { id: 1, firstName: "Sofia", lastName: "Garcia", dob: "2017-08-22", relationship: "Child",
      gender: "female", citizenship: "us_citizen", ssn: "987-65-4321",
      isDisabled: false, isStudent: false, isPregnant: false, schoolEnrolled: true },
    { id: 2, firstName: "Diego", lastName: "Garcia", dob: "2021-11-05", relationship: "Child",
      gender: "male", citizenship: "us_citizen", ssn: "987-65-4322",
      isDisabled: false, isStudent: false, isPregnant: false, schoolEnrolled: false },
  ],
  employmentIncome: "2000", selfEmploymentIncome: "", ssiIncome: "", ssdiIncome: "",
  socialSecurityIncome: "", unemploymentIncome: "", childSupportIncome: "",
  alimonyIncome: "", pensionIncome: "", rentalIncome: "", investmentIncome: "", otherIncome: "",
  housingType: "rent", monthlyRent: "1400", monthlyMortgage: "", propertyTax: "", homeInsurance: "",
  electricBill: "85", gasBill: "40", waterBill: "30", phoneBill: "45", internetBill: "50",
  utilityProvider: "Southern California Edison (SCE)", isUtilityAccountHolder: true,
  childcareCost: "200", medicalExpenses: "",
  checkingBalance: "450", savingsBalance: "200", vehicleValue: "3500", otherAssets: "",
  isPregnant: false, isBreastfeeding: false, currentPrograms: [],
  needsTaxHelp: true, hasFiledTaxes: false,
};

export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(INITIAL_DATA);
  const [submissions, setSubmissions] = useState({});
  const [demoTaps, setDemoTaps] = useState(0);

  const update = useCallback((field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const results = useMemo(() => checkEligibility(data), [data]);
  const currentStep = STEPS[step];

  const handleRestart = () => {
    setData(INITIAL_DATA);
    setSubmissions({});
    setStep(0);
  };

  const renderSection = () => {
    switch (currentStep.id) {
      case "personal": return <PersonalSection data={data} update={update} />;
      case "household": return <HouseholdSection data={data} update={update} />;
      case "income": return <IncomeSection data={data} update={update} />;
      case "housing": return <HousingSection data={data} update={update} />;
      case "additional": return <AdditionalSection data={data} update={update} />;
      case "results": return <ResultsSection data={data} results={results} onStartApplications={() => setStep(step + 1)} />;
      case "documents": return <DocumentsSection results={results} />;
      case "application": return <FormCarousel data={data} results={results} onComplete={(subs) => { setSubmissions(subs); setStep(step + 1); }} onBack={() => setStep(step - 1)} />;
      case "submitted": return <SubmittedSection data={data} results={results} submissions={submissions} onRestart={handleRestart} />;
      default: return null;
    }
  };

  const likelyCount = Object.values(results).filter((r) => r.status === "likely").length;

  // Determine nav button labels
  const getNextLabel = () => {
    if (step === 4) return "View Results";
    if (step === 5) return "Start Applications";
    return "Continue";
  };

  const isLastStep = step === STEPS.length - 1;
  const isCarouselStep = currentStep.id === "application";

  return (
    <div className="min-h-screen bg-stone-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => {
              const next = demoTaps + 1;
              setDemoTaps(next);
              if (next >= 3) {
                setData(DEMO_DATA);
                setStep(0);
                setDemoTaps(0);
              }
            }}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-600 to-teal-700 flex items-center justify-center">
              <Shield className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-stone-800 leading-tight" style={{ fontFamily: "'Instrument Serif', serif" }}>
                BenefitsBridge
              </h1>
              <p className="text-[10px] text-stone-400 leading-tight -mt-0.5">Southern California Benefits Screener</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {likelyCount > 0 && (
              <span className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {likelyCount} program{likelyCount !== 1 ? "s" : ""} likely
              </span>
            )}
            <button onClick={handleRestart}
              className="text-xs text-stone-400 hover:text-stone-600 transition-colors px-2 py-1 rounded hover:bg-stone-100">
              New Intake
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex gap-6">
        {/* Left sidebar */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <nav className="sticky top-20 space-y-1">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const isActive = i === step;
              const isComplete = i < step;
              return (
                <button key={s.id} onClick={() => setStep(i)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all text-left
                    ${isActive ? "bg-teal-50 text-teal-700 font-semibold" :
                      isComplete ? "text-stone-600 hover:bg-stone-100" : "text-stone-400 hover:bg-stone-100 hover:text-stone-600"}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
                    ${isActive ? "bg-teal-600 text-white" : isComplete ? "bg-teal-100 text-teal-700" : "bg-stone-100 text-stone-400"}`}>
                    {isComplete ? <Check className="w-3.5 h-3.5" /> : i + 1}
                  </div>
                  {s.label}
                </button>
              );
            })}

            <div className="mt-6 pt-4 border-t border-stone-100">
              <EligibilitySidebar results={results} />
            </div>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {/* Mobile step indicator — grouped by phase */}
          <div className="lg:hidden mb-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-hide">
              {PHASES.map((phase) => {
                const phaseSteps = STEPS.filter((s) => s.phase === phase);
                const phaseStartIdx = STEPS.findIndex((s) => s.phase === phase);
                const phaseEndIdx = phaseStartIdx + phaseSteps.length - 1;
                const isActive = step >= phaseStartIdx && step <= phaseEndIdx;
                const isComplete = step > phaseEndIdx;
                const stepInPhase = step - phaseStartIdx;

                return (
                  <button
                    key={phase}
                    onClick={() => setStep(phaseStartIdx)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all min-h-[36px]
                      ${isActive ? "bg-teal-600 text-white" : isComplete ? "bg-teal-50 text-teal-700" : "bg-stone-100 text-stone-400"}`}
                  >
                    {isComplete ? <Check className="w-3 h-3" /> : null}
                    {phase}
                    {isActive && phaseSteps.length > 1 && (
                      <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px]">
                        {stepInPhase + 1}/{phaseSteps.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form card with transition */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-8 transition-all duration-200">
            {renderSection()}
          </div>

          {/* Navigation */}
          {!isLastStep && !isCarouselStep && (
            <div className="flex items-center justify-between mt-4 sticky bottom-0 bg-stone-50 py-3 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:static lg:bg-transparent lg:py-0 lg:mx-0 lg:px-0 z-10">
              <button onClick={() => setStep(Math.max(0, step - 1))}
                disabled={step === 0}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all min-h-[44px]
                  ${step === 0 ? "text-stone-300 cursor-not-allowed" : "text-stone-600 hover:bg-stone-100 active:bg-stone-200"}`}>
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => setStep(Math.min(STEPS.length - 1, step + 1))}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium bg-teal-600 text-white
                  hover:bg-teal-700 active:bg-teal-800 transition-all shadow-sm min-h-[44px]">
                {getNextLabel()} <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
          {isLastStep && (
            <div className="flex items-center justify-between mt-4">
              <button onClick={() => setStep(step - 1)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100 transition-all min-h-[44px]">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            </div>
          )}
        </main>

        {/* Right sidebar - eligibility preview on wider screens */}
        <aside className="hidden xl:block w-48 flex-shrink-0">
          <div className="sticky top-20 bg-white rounded-xl border border-stone-200 p-4">
            <div className="text-center mb-3 pb-3 border-b border-stone-100">
              <p className="text-2xl font-bold text-teal-700">{pctFPL(sumIncome(data) * 12, getHHSize(data))}%</p>
              <p className="text-[10px] text-stone-400 uppercase tracking-wider">of FPL</p>
              <p className="text-xs text-stone-500 mt-1">HH of {getHHSize(data)}</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-stone-800">{fmtCurrency(sumIncome(data))}</p>
              <p className="text-[10px] text-stone-400 uppercase tracking-wider">Monthly Income</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
