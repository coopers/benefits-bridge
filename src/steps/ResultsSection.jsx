import { CheckCircle2, AlertCircle, ChevronRight, ArrowRight } from "lucide-react";
import { StatusBadge, SectionTitle } from "../components/ui";
import { PROGRAMS } from "../constants";
import { getHHSize, sumIncome, pctFPL, fmtCurrency } from "../utils";

export const ResultsSection = ({ data, results, onStartApplications }) => {
  const hhSize = getHHSize(data);
  const monthly = sumIncome(data);
  const annual = monthly * 12;
  const pct = pctFPL(annual, hhSize);

  const sorted = PROGRAMS.map((p) => ({ ...p, result: results[p.id] }))
    .sort((a, b) => {
      const order = { likely: 0, possible: 1, needs_info: 2, unlikely: 3 };
      return (order[a.result?.status] ?? 4) - (order[b.result?.status] ?? 4);
    });

  const likelyCount = sorted.filter((p) => p.result?.status === "likely").length;
  const possibleCount = sorted.filter((p) => p.result?.status === "possible").length;

  return (
    <div>
      <SectionTitle>Eligibility Screening Results</SectionTitle>

      <div className="bg-gradient-to-br from-teal-700 to-teal-900 rounded-2xl p-5 text-white mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-teal-200 text-sm">Applicant</p>
            <h3 className="text-xl font-bold">{data.firstName} {data.lastName}</h3>
          </div>
          <div className="text-right">
            <p className="text-teal-200 text-sm">Household of {hhSize}</p>
            <p className="text-lg font-semibold">{pct}% FPL</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold">{likelyCount}</p>
            <p className="text-xs text-teal-200">Likely Eligible</p>
          </div>
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold">{possibleCount}</p>
            <p className="text-xs text-teal-200">Possibly Eligible</p>
          </div>
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold">{fmtCurrency(monthly)}</p>
            <p className="text-xs text-teal-200">Monthly Income</p>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-amber-800">
          This is a <strong>preliminary screening</strong> only. Actual eligibility is determined by each program during the application process.
          Income limits use 2024 Federal Poverty Level guidelines and may vary by program.
        </p>
      </div>

      <div className="space-y-3">
        {sorted.map((p) => {
          const r = p.result || {};
          const Icon = p.icon;
          return (
            <details key={p.id} className="group border border-stone-200 rounded-xl overflow-hidden"
              open={r.status === "likely" || r.status === "possible"}>
              <summary className="flex items-center gap-3 p-4 cursor-pointer hover:bg-stone-50 transition-colors list-none [&::-webkit-details-marker]:hidden">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: p.color + "15" }}>
                  <Icon className="w-5 h-5" style={{ color: p.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-stone-800">{p.name}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-xs text-stone-400 mt-0.5">{r.benefit || p.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-300 group-open:rotate-90 transition-transform flex-shrink-0" />
              </summary>
              <div className="px-4 pb-4 border-t border-stone-100 pt-3">
                {r.reasons?.length > 0 && (
                  <div className="mb-2">
                    {r.reasons.map((reason, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-emerald-700 mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                )}
                {r.issues?.length > 0 && (
                  <div>
                    {r.issues.map((issue, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-stone-500 mb-1">
                        <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                        <span>{issue}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </details>
          );
        })}
      </div>

      {likelyCount > 0 && (
        <div className="mt-6">
          <button onClick={onStartApplications}
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold
              bg-teal-600 text-white hover:bg-teal-700 transition-all shadow-sm">
            Start Applications <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-xs text-stone-400 text-center mt-2">
            We'll help you gather documents and apply for {likelyCount} program{likelyCount !== 1 ? "s" : ""}
          </p>
        </div>
      )}
    </div>
  );
};
