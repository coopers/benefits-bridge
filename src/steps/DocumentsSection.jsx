import { useState } from "react";
import { Camera, CheckCircle2, Upload, Smartphone } from "lucide-react";
import { SectionTitle } from "../components/ui";
import { PROGRAMS } from "../constants";
import { getRequiredDocuments } from "../constants/documentRequirements";

const programLabel = (id) => {
  const p = PROGRAMS.find((p) => p.id === id);
  return p ? p.name.split("(")[0].trim() : id;
};

const programColor = (id) => {
  const p = PROGRAMS.find((p) => p.id === id);
  return p?.color || "#6b7280";
};

export const DocumentsSection = ({ results }) => {
  const eligibleIds = Object.entries(results)
    .filter(([, r]) => r.status === "likely" || r.status === "possible")
    .map(([id]) => id);

  const documents = getRequiredDocuments(eligibleIds);
  const [captured, setCaptured] = useState({});
  const [capturing, setCapturing] = useState(null);

  const simulateCapture = (docId) => {
    setCapturing(docId);
    setTimeout(() => {
      setCapturing(null);
      setCaptured((prev) => ({ ...prev, [docId]: true }));
    }, 1500);
  };

  const capturedCount = Object.values(captured).filter(Boolean).length;
  const totalDocs = documents.length;

  const renderDocCard = (doc) => {
    const isCapturing = capturing === doc.id;
    const isCaptured = captured[doc.id];

    return (
      <div
        key={doc.id}
        onClick={() => !isCaptured && !isCapturing && simulateCapture(doc.id)}
        className={`border rounded-xl p-4 transition-all ${
          isCaptured
            ? "border-teal-300 bg-teal-50/50"
            : isCapturing
            ? "border-violet-300 bg-violet-50/30"
            : "border-stone-200 hover:border-teal-300 cursor-pointer hover:shadow-sm"
        }`}
      >
        <div className="flex items-start gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
            isCaptured
              ? "bg-teal-100"
              : isCapturing
              ? "bg-violet-100 animate-pulse"
              : "bg-stone-100"
          }`}>
            {isCaptured ? (
              <CheckCircle2 className="w-6 h-6 text-teal-600" />
            ) : isCapturing ? (
              <div className="relative">
                <Camera className="w-6 h-6 text-violet-500" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              </div>
            ) : (
              <Camera className="w-6 h-6 text-stone-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-sm font-semibold ${
                isCaptured ? "text-teal-800" : "text-stone-800"
              }`}>
                {doc.name}
              </span>
              {isCaptured && (
                <span className="text-[10px] font-medium text-teal-700 bg-teal-100 px-1.5 py-0.5 rounded">
                  Captured
                </span>
              )}
              {isCapturing && (
                <span className="text-[10px] font-medium text-violet-700 bg-violet-100 px-1.5 py-0.5 rounded animate-pulse">
                  Scanning...
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500 mt-0.5">{doc.description}</p>
            <p className="text-xs text-stone-400 mt-1 italic">{doc.examples}</p>
            {doc.conditions?.length > 0 && (
              <div className="mt-1">
                {doc.conditions.map((c, i) => (
                  <p key={i} className="text-xs text-amber-600 italic">{c}</p>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-1 mt-2">
              {doc.programs.map((pid) => (
                <span
                  key={pid}
                  className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium"
                  style={{ backgroundColor: programColor(pid) + "15", color: programColor(pid) }}
                >
                  {programLabel(pid)}
                </span>
              ))}
            </div>
          </div>
          {!isCaptured && !isCapturing && (
            <div className="flex-shrink-0 mt-1">
              <Upload className="w-4 h-4 text-stone-300" />
            </div>
          )}
        </div>

        {isCapturing && (
          <div className="mt-3">
            <div className="w-full bg-violet-100 rounded-full h-1.5 overflow-hidden">
              <div className="bg-violet-500 h-1.5 rounded-full animate-progress" />
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <SectionTitle sub={`${totalDocs} documents needed across ${eligibleIds.length} programs — tap each to upload`}>
        Documents
      </SectionTitle>

      {/* Demo badge */}
      <div className="bg-violet-50 border border-violet-200 rounded-xl p-3 mb-6 flex items-start gap-2">
        <Smartphone className="w-4 h-4 text-violet-600 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-xs font-semibold text-violet-800">Demo Mode</p>
          <p className="text-xs text-violet-600">
            In production, this will use your phone's camera to capture documents. Tap a card below to simulate capturing a document.
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="bg-teal-50 border border-teal-100 rounded-xl p-4 mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-teal-800">Upload Progress</span>
          <span className="text-sm font-semibold text-teal-900">{capturedCount} / {totalDocs}</span>
        </div>
        <div className="w-full bg-teal-100 rounded-full h-2">
          <div
            className="bg-teal-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${totalDocs > 0 ? (capturedCount / totalDocs) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Required docs */}
      {documents.filter((d) => d.isRequired).length > 0 && (
        <div className="space-y-3 mb-6">
          <h4 className="text-sm font-semibold text-stone-700 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />
            Required Documents
          </h4>
          {documents.filter((d) => d.isRequired).map(renderDocCard)}
        </div>
      )}

      {/* Conditional docs */}
      {documents.filter((d) => !d.isRequired).length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-stone-700 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            May Be Needed
          </h4>
          {documents.filter((d) => !d.isRequired).map(renderDocCard)}
        </div>
      )}

      {capturedCount === totalDocs && totalDocs > 0 && (
        <div className="mt-6 bg-teal-50 border border-teal-200 rounded-xl p-4 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-teal-800">All documents captured</p>
            <p className="text-xs text-teal-600 mt-0.5">Ready to proceed to application review.</p>
          </div>
        </div>
      )}
    </div>
  );
};
