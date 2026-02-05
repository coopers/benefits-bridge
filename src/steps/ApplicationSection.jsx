import { useState, useEffect, useRef } from "react";
import { FileText, CheckCircle2, Smartphone, PenTool } from "lucide-react";
import { SectionTitle } from "../components/ui";
import { PROGRAMS } from "../constants";
import { getHHSize, sumIncome, fmtCurrency, calcAge } from "../utils";

const SignaturePad = ({ name, onSign }) => {
  const [signed, setSigned] = useState(false);
  const [animating, setAnimating] = useState(false);
  const pathRef = useRef(null);

  const startSigning = () => {
    if (signed) return;
    setAnimating(true);
    setTimeout(() => {
      setAnimating(false);
      setSigned(true);
      onSign?.();
    }, 2000);
  };

  return (
    <div
      className={`border-2 rounded-xl p-4 transition-all cursor-pointer ${
        signed ? "border-teal-300 bg-teal-50/50" : "border-dashed border-stone-300 hover:border-teal-400"
      }`}
      onClick={startSigning}
    >
      <div className="flex items-center gap-2 mb-2">
        <PenTool className={`w-4 h-4 ${signed ? "text-teal-600" : "text-stone-400"}`} />
        <span className={`text-xs font-medium ${signed ? "text-teal-700" : "text-stone-500"}`}>
          {signed ? "Signed" : animating ? "Signing..." : "Tap to sign"}
        </span>
      </div>
      <div className="h-16 flex items-center justify-center">
        {signed || animating ? (
          <svg viewBox="0 0 300 60" className="w-full h-full max-w-[280px]">
            <path
              ref={pathRef}
              d="M 20 40 C 40 10, 60 10, 80 35 C 100 60, 110 20, 130 30 C 150 40, 160 15, 180 25 C 200 35, 210 20, 230 30 C 250 40, 260 25, 280 30"
              fill="none"
              stroke="#0d9488"
              strokeWidth="2.5"
              strokeLinecap="round"
              className={animating ? "animate-draw-signature" : ""}
              style={animating ? {} : { strokeDasharray: "none" }}
            />
            {signed && (
              <text x="150" y="55" textAnchor="middle" className="text-[10px] fill-stone-400">
                {name}
              </text>
            )}
          </svg>
        ) : (
          <p className="text-sm text-stone-300 italic">Sign here</p>
        )}
      </div>
    </div>
  );
};

export const ApplicationSection = ({ data, results }) => {
  const [signed, setSigned] = useState(false);
  const hhSize = getHHSize(data);
  const monthly = sumIncome(data);
  const applicantAge = calcAge(data.dob);
  const members = data.householdMembers || [];

  const eligiblePrograms = Object.entries(results)
    .filter(([, r]) => r.status === "likely" || r.status === "possible")
    .map(([id]) => id);

  const primaryProgram = eligiblePrograms.includes("calfresh") ? "calfresh" : eligiblePrograms[0];
  const programInfo = PROGRAMS.find((p) => p.id === primaryProgram);

  return (
    <div>
      <SectionTitle sub="Review your pre-filled application before signing">Review & Sign</SectionTitle>

      {/* Demo badge */}
      <div className="bg-violet-50 border border-violet-200 rounded-xl p-3 mb-6 flex items-start gap-2">
        <Smartphone className="w-4 h-4 text-violet-600 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-xs font-semibold text-violet-800">Demo Mode</p>
          <p className="text-xs text-violet-600">
            This shows how user data will pre-fill applications. In production, this would generate actual program forms.
          </p>
        </div>
      </div>

      {/* Form header */}
      <div className="border border-stone-200 rounded-xl overflow-hidden mb-6">
        <div className="bg-stone-800 px-5 py-3 flex items-center justify-between">
          <div>
            <p className="text-white text-sm font-bold">
              {primaryProgram === "calfresh" ? "CF-285" : programInfo?.name || "Application"} — Application for Benefits
            </p>
            <p className="text-stone-400 text-xs">State of California • Health and Human Services Agency</p>
          </div>
          <FileText className="w-5 h-5 text-stone-400" />
        </div>

        <div className="p-5 space-y-5">
          {/* Applicant info */}
          <div>
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">Section 1 — Applicant Information</h4>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Full Name" value={`${data.firstName} ${data.middleName ? data.middleName + " " : ""}${data.lastName}`} />
              <Field label="Date of Birth" value={data.dob || "—"} />
              <Field label="Age" value={applicantAge != null ? `${applicantAge}` : "—"} />
              <Field label="Gender" value={data.gender || "—"} />
              <Field label="SSN / ITIN" value={data.ssn ? "•••-••-" + (data.ssn.slice(-4) || "••••") : "—"} />
              <Field label="Citizenship" value={formatCitizenship(data.citizenship)} />
              <Field label="Marital Status" value={data.maritalStatus || "—"} />
              <Field label="Language" value={data.language || "English"} />
            </div>
          </div>

          <hr className="border-stone-100" />

          {/* Address */}
          <div>
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">Section 2 — Address & Contact</h4>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Street Address" value={data.street ? `${data.street}${data.unit ? `, ${data.unit}` : ""}` : "—"} />
              <Field label="City, County, ZIP" value={[data.city, data.county, data.zip].filter(Boolean).join(", ") || "—"} />
              <Field label="Phone" value={data.phone || "—"} />
              <Field label="Email" value={data.email || "—"} />
            </div>
          </div>

          <hr className="border-stone-100" />

          {/* Household */}
          <div>
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">
              Section 3 — Household ({hhSize} member{hhSize !== 1 ? "s" : ""})
            </h4>
            {members.length > 0 ? (
              <div className="space-y-2">
                {members.map((m, i) => (
                  <div key={m.id || i} className="bg-stone-50 rounded-lg p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="font-medium text-stone-700">{m.firstName} {m.lastName}</span>
                      <span className="text-stone-500">{m.relationship}</span>
                    </div>
                    <div className="flex gap-4 mt-1 text-stone-500">
                      <span>DOB: {m.dob || "—"}</span>
                      {m.dob && <span>Age: {calcAge(m.dob)}</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-400">No additional household members</p>
            )}
          </div>

          <hr className="border-stone-100" />

          {/* Income */}
          <div>
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">Section 4 — Income</h4>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Monthly Gross Income" value={fmtCurrency(monthly)} />
              <Field label="Annual Income" value={fmtCurrency(monthly * 12)} />
              {parseFloat(data.employmentIncome) > 0 && <Field label="Employment" value={fmtCurrency(parseFloat(data.employmentIncome))} />}
              {parseFloat(data.selfEmploymentIncome) > 0 && <Field label="Self-Employment" value={fmtCurrency(parseFloat(data.selfEmploymentIncome))} />}
            </div>
          </div>

          <hr className="border-stone-100" />

          {/* Housing */}
          <div>
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">Section 5 — Housing</h4>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Housing Type" value={formatHousing(data.housingType)} />
              {data.housingType === "rent" && <Field label="Monthly Rent" value={fmtCurrency(parseFloat(data.monthlyRent) || 0)} />}
              {data.housingType === "own" && <Field label="Monthly Mortgage" value={fmtCurrency(parseFloat(data.monthlyMortgage) || 0)} />}
            </div>
          </div>

          <hr className="border-stone-100" />

          {/* Programs */}
          <div>
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">Programs Applied For</h4>
            <div className="flex flex-wrap gap-2">
              {eligiblePrograms.map((id) => {
                const p = PROGRAMS.find((p) => p.id === id);
                if (!p) return null;
                return (
                  <span key={id} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border"
                    style={{ backgroundColor: p.color + "10", borderColor: p.color + "30", color: p.color }}>
                    {p.name}
                  </span>
                );
              })}
            </div>
          </div>

          {primaryProgram === "calfresh" && (
            <>
              <hr className="border-stone-100" />
              <div>
                <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">Referred By</h4>
                <div className="bg-stone-50 rounded-lg p-3">
                  <p className="text-xs text-stone-600 font-medium">LA Regional Food Bank — CalFresh Outreach</p>
                  <p className="text-xs text-stone-400">BenefitsBridge Digital Intake</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Certification */}
      <div className="border border-stone-200 rounded-xl p-5 mb-4">
        <h4 className="text-sm font-semibold text-stone-800 mb-2">Applicant Certification</h4>
        <p className="text-xs text-stone-500 leading-relaxed mb-4">
          I certify under penalty of perjury that the information I have provided on this form is true and correct to the best
          of my knowledge. I understand that providing false information may result in denial of benefits and possible prosecution.
          I authorize the release of information necessary to determine my eligibility for the programs I am applying for.
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-stone-400 mb-2">Applicant Signature</p>
            <SignaturePad name={`${data.firstName} ${data.lastName}`} onSign={() => setSigned(true)} />
          </div>
          <div>
            <p className="text-xs text-stone-400 mb-2">Date</p>
            <div className="border border-stone-200 rounded-xl p-4 h-[88px] flex items-center justify-center">
              <p className="text-sm text-stone-600">{new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
            </div>
          </div>
        </div>
      </div>

      {signed && (
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-teal-800">Application signed</p>
            <p className="text-xs text-teal-600 mt-0.5">Ready to submit. Tap "Continue" to proceed.</p>
          </div>
        </div>
      )}
    </div>
  );
};

function Field({ label, value }) {
  return (
    <div>
      <p className="text-[10px] text-stone-400 uppercase tracking-wider">{label}</p>
      <p className="text-sm text-stone-800 font-medium">{value}</p>
    </div>
  );
}

function formatCitizenship(val) {
  const map = {
    us_citizen: "U.S. Citizen",
    permanent_resident: "Permanent Resident",
    qualified_immigrant: "Qualified Immigrant",
    undocumented: "Undocumented",
    daca: "DACA",
    refugee_asylee: "Refugee / Asylee",
    other: "Other",
  };
  return map[val] || val || "—";
}

function formatHousing(val) {
  const map = {
    rent: "Renting",
    own: "Own / Mortgage",
    homeless: "Homeless / Unhoused",
    living_with_others: "Living with others",
    subsidized: "Subsidized housing",
    other: "Other",
  };
  return map[val] || val || "—";
}
