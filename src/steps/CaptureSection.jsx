import { useState } from "react";
import { Camera, CheckCircle2, Upload, AlertCircle, Smartphone } from "lucide-react";
import { SectionTitle } from "../components/ui";
import { PROGRAMS } from "../constants";
import { getRequiredDocuments } from "../constants/documentRequirements";

export const CaptureSection = ({ results }) => {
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

  return (
    <div>
      <SectionTitle sub="Take photos or upload scans of your documents">Upload Documents</SectionTitle>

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
      <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-stone-700">Upload Progress</span>
          <span className="text-sm font-semibold text-stone-800">{capturedCount} / {documents.length}</span>
        </div>
        <div className="w-full bg-stone-200 rounded-full h-2">
          <div
            className="bg-teal-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${documents.length > 0 ? (capturedCount / documents.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      <div className="grid gap-3">
        {documents.map((doc) => {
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
              <div className="flex items-center gap-3">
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
                  <div className="flex items-center gap-2">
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
                  <p className="text-xs text-stone-500 mt-0.5">{doc.examples}</p>
                </div>
                {!isCaptured && !isCapturing && (
                  <div className="flex-shrink-0">
                    <Upload className="w-4 h-4 text-stone-300" />
                  </div>
                )}
              </div>

              {/* Animated capture bar */}
              {isCapturing && (
                <div className="mt-3">
                  <div className="w-full bg-violet-100 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-violet-500 h-1.5 rounded-full animate-progress" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {capturedCount === documents.length && documents.length > 0 && (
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
