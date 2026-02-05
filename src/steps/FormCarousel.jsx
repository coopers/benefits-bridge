import { useState, useCallback } from "react";
import { ChevronLeft, CheckCircle2, Smartphone } from "lucide-react";
import { SectionTitle } from "../components/ui";
import { PROGRAMS } from "../constants";
import { ProgramFormCard } from "./ProgramFormCard";

export const FormCarousel = ({ data, results, onComplete, onBack }) => {
  // Get eligible programs, CalFresh first
  const eligiblePrograms = Object.entries(results)
    .filter(([, r]) => r.status === "likely" || r.status === "possible")
    .map(([id]) => id)
    .sort((a, b) => {
      if (a === "calfresh") return -1;
      if (b === "calfresh") return 1;
      return 0;
    });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [signedForms, setSignedForms] = useState({});
  const [showFlash, setShowFlash] = useState(false);

  const totalForms = eligiblePrograms.length;
  const currentProgramId = eligiblePrograms[currentIndex];
  const currentProgram = PROGRAMS.find((p) => p.id === currentProgramId);

  const handleSign = useCallback((programId) => {
    const confirmationId = Math.random().toString(36).substring(2, 10).toUpperCase();
    const submission = { confirmationId, signedAt: new Date().toISOString() };

    const updated = { ...signedForms, [programId]: submission };
    setSignedForms(updated);

    // Show green flash
    setShowFlash(true);

    setTimeout(() => {
      setShowFlash(false);

      // If last form, complete
      if (currentIndex >= totalForms - 1) {
        onComplete(updated);
      } else {
        // Advance to next form
        setCurrentIndex((prev) => prev + 1);
      }
    }, 1200);
  }, [signedForms, currentIndex, totalForms, onComplete]);

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      onBack();
    }
  };

  if (totalForms === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-stone-500">No eligible programs to apply for.</p>
      </div>
    );
  }

  return (
    <div>
      <SectionTitle sub={`Sign each application to submit — ${Object.keys(signedForms).length} of ${totalForms} complete`}>
        Sign & Submit
      </SectionTitle>

      {/* Demo badge */}
      <div className="bg-violet-50 border border-violet-200 rounded-xl p-3 mb-6 flex items-start gap-2">
        <Smartphone className="w-4 h-4 text-violet-600 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-xs font-semibold text-violet-800">Demo Mode</p>
          <p className="text-xs text-violet-600">
            Each form is pre-filled with your data. Tap "Sign here" to submit each application.
          </p>
        </div>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-stone-600">
          Form {currentIndex + 1} of {totalForms}
        </p>
        <div className="flex items-center gap-1.5">
          {eligiblePrograms.map((id, i) => {
            const isCurrent = i === currentIndex;
            const isDone = !!signedForms[id];
            return (
              <button
                key={id}
                onClick={() => setCurrentIndex(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  isDone ? "bg-teal-500" : isCurrent ? "bg-teal-600 scale-125" : "bg-stone-200"
                }`}
                title={PROGRAMS.find(p => p.id === id)?.name}
              />
            );
          })}
        </div>
      </div>

      {/* Program name chip */}
      {currentProgram && (
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: currentProgram.color + "15" }}>
            <currentProgram.icon className="w-4 h-4" style={{ color: currentProgram.color }} />
          </div>
          <span className="text-sm font-semibold text-stone-800">{currentProgram.name}</span>
          {signedForms[currentProgramId] && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3" /> Submitted
            </span>
          )}
        </div>
      )}

      {/* Success flash overlay */}
      {showFlash && (
        <div className="animate-success-flash bg-teal-50 border border-teal-200 rounded-xl p-4 mb-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-teal-800">
              {currentProgram?.name} application submitted
            </p>
            <p className="text-xs text-teal-600">
              Confirmation: {signedForms[currentProgramId]?.confirmationId}
            </p>
          </div>
        </div>
      )}

      {/* Form card with slide animation */}
      <div key={currentProgramId} className="animate-slide-in-right">
        <ProgramFormCard
          programId={currentProgramId}
          data={data}
          onSign={handleSign}
          isSigned={!!signedForms[currentProgramId]}
        />
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-4 sticky bottom-0 bg-stone-50 py-3 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:static lg:bg-transparent lg:py-0 lg:mx-0 lg:px-0 z-10">
        <button onClick={handleBack}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100 active:bg-stone-200 transition-all min-h-[44px]">
          <ChevronLeft className="w-4 h-4" /> {currentIndex === 0 ? "Back" : "Previous Form"}
        </button>
        <div className="text-xs text-stone-400">
          {Object.keys(signedForms).length}/{totalForms} signed
        </div>
      </div>
    </div>
  );
};
