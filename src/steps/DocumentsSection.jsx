import { useState } from "react";
import { FileText, CheckCircle2, AlertCircle, ChevronRight } from "lucide-react";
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
  const [checked, setChecked] = useState({});

  const toggle = (docId) => setChecked((prev) => ({ ...prev, [docId]: !prev[docId] }));

  const totalDocs = documents.length;
  const checkedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div>
      <SectionTitle sub={`${totalDocs} documents needed across ${eligibleIds.length} programs — many are shared`}>
        Documents Needed
      </SectionTitle>

      {/* Progress */}
      <div className="bg-teal-50 border border-teal-100 rounded-xl p-4 mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-teal-800">Document Checklist</span>
          <span className="text-sm font-semibold text-teal-900">{checkedCount} / {totalDocs}</span>
        </div>
        <div className="w-full bg-teal-100 rounded-full h-2">
          <div
            className="bg-teal-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${totalDocs > 0 ? (checkedCount / totalDocs) * 100 : 0}%` }}
          />
        </div>
        {checkedCount === totalDocs && totalDocs > 0 && (
          <p className="text-xs text-teal-700 mt-2 font-medium">All documents ready — you can proceed to upload!</p>
        )}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-amber-800">
          Many documents are shared across programs. Gathering them once covers multiple applications.
          Check off each document you already have.
        </p>
      </div>

      {/* Required docs */}
      <div className="space-y-3 mb-6">
        <h4 className="text-sm font-semibold text-stone-700 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />
          Required Documents
        </h4>
        {documents.filter((d) => d.isRequired).map((doc) => (
          <div
            key={doc.id}
            className={`border rounded-xl p-4 transition-all cursor-pointer ${
              checked[doc.id]
                ? "border-teal-300 bg-teal-50/50"
                : "border-stone-200 hover:border-stone-300"
            }`}
            onClick={() => toggle(doc.id)}
          >
            <div className="flex items-start gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                checked[doc.id] ? "bg-teal-600" : "border-2 border-stone-300"
              }`}>
                {checked[doc.id] && <CheckCircle2 className="w-4 h-4 text-white" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-sm font-semibold ${checked[doc.id] ? "text-teal-800 line-through" : "text-stone-800"}`}>
                    {doc.name}
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">{doc.description}</p>
                <p className="text-xs text-stone-400 mt-1 italic">{doc.examples}</p>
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
            </div>
          </div>
        ))}
      </div>

      {/* Conditional docs */}
      {documents.filter((d) => !d.isRequired).length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-stone-700 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            May Be Needed
          </h4>
          {documents.filter((d) => !d.isRequired).map((doc) => (
            <div
              key={doc.id}
              className={`border rounded-xl p-4 transition-all cursor-pointer ${
                checked[doc.id]
                  ? "border-teal-300 bg-teal-50/50"
                  : "border-stone-200 hover:border-stone-300"
              }`}
              onClick={() => toggle(doc.id)}
            >
              <div className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                  checked[doc.id] ? "bg-teal-600" : "border-2 border-stone-300"
                }`}>
                  {checked[doc.id] && <CheckCircle2 className="w-4 h-4 text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <span className={`text-sm font-semibold ${checked[doc.id] ? "text-teal-800 line-through" : "text-stone-800"}`}>
                    {doc.name}
                  </span>
                  <p className="text-xs text-stone-500 mt-0.5">{doc.description}</p>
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
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
