import { FileText } from "lucide-react";
import { SignaturePad } from "../components/SignaturePad";
import { PROGRAMS } from "../constants";
import { PROGRAM_FORM_CONFIGS } from "../constants/programFormConfigs";
import { getHHSize, sumIncome, fmtCurrency, calcAge } from "../utils";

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

const SECTION_RENDERERS = {
  applicant: (data) => {
    const applicantAge = calcAge(data.dob);
    return (
      <div>
        <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">Applicant Information</h4>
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
    );
  },

  address: (data) => (
    <div>
      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">Address & Contact</h4>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Street Address" value={data.street ? `${data.street}${data.unit ? `, ${data.unit}` : ""}` : "—"} />
        <Field label="City, County, ZIP" value={[data.city, data.county, data.zip].filter(Boolean).join(", ") || "—"} />
        <Field label="Phone" value={data.phone || "—"} />
        <Field label="Email" value={data.email || "—"} />
      </div>
    </div>
  ),

  household: (data) => {
    const hhSize = getHHSize(data);
    const members = data.householdMembers || [];
    return (
      <div>
        <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">
          Household ({hhSize} member{hhSize !== 1 ? "s" : ""})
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
    );
  },

  income: (data) => {
    const monthly = sumIncome(data);
    return (
      <div>
        <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">Income</h4>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Monthly Gross Income" value={fmtCurrency(monthly)} />
          <Field label="Annual Income" value={fmtCurrency(monthly * 12)} />
          {parseFloat(data.employmentIncome) > 0 && <Field label="Employment" value={fmtCurrency(parseFloat(data.employmentIncome))} />}
          {parseFloat(data.selfEmploymentIncome) > 0 && <Field label="Self-Employment" value={fmtCurrency(parseFloat(data.selfEmploymentIncome))} />}
        </div>
      </div>
    );
  },

  housing: (data) => (
    <div>
      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">Housing</h4>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Housing Type" value={formatHousing(data.housingType)} />
        {data.housingType === "rent" && <Field label="Monthly Rent" value={fmtCurrency(parseFloat(data.monthlyRent) || 0)} />}
        {data.housingType === "own" && <Field label="Monthly Mortgage" value={fmtCurrency(parseFloat(data.monthlyMortgage) || 0)} />}
      </div>
    </div>
  ),
};

export const ProgramFormCard = ({ programId, data, onSign, isSigned }) => {
  const config = PROGRAM_FORM_CONFIGS[programId];
  const program = PROGRAMS.find((p) => p.id === programId);
  if (!config || !program) return null;

  return (
    <div className="border border-stone-200 rounded-xl overflow-hidden">
      {/* Dark header bar */}
      <div className="bg-stone-800 px-5 py-3 flex items-center justify-between">
        <div>
          <p className="text-white text-sm font-bold">{config.formId} — {config.title}</p>
          <p className="text-stone-400 text-xs">{config.agency}</p>
        </div>
        <FileText className="w-5 h-5 text-stone-400" />
      </div>

      <div className="p-5 space-y-5">
        {/* Shared sections */}
        {config.sections.map((sectionKey, i) => {
          const renderer = SECTION_RENDERERS[sectionKey];
          if (!renderer) return null;
          return (
            <div key={sectionKey}>
              {i > 0 && <hr className="border-stone-100 mb-5" />}
              {renderer(data)}
            </div>
          );
        })}

        {/* Program-specific section */}
        {config.specific && (
          <>
            <hr className="border-stone-100" />
            <div>
              <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">{config.specific.label}</h4>
              <div className="grid grid-cols-2 gap-3">
                {config.specific.fields.map((field) => (
                  <Field key={field.key} label={field.label} value={field.getValue(data)} />
                ))}
              </div>
            </div>
          </>
        )}

        {/* Certification */}
        <hr className="border-stone-100" />
        <div>
          <h4 className="text-sm font-semibold text-stone-800 mb-2">Applicant Certification</h4>
          <p className="text-xs text-stone-500 leading-relaxed mb-4">{config.certification}</p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-stone-400 mb-2">Applicant Signature</p>
              {isSigned ? (
                <div className="border-2 border-teal-300 bg-teal-50/50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium text-teal-700">Signed</span>
                  </div>
                  <div className="h-16 flex items-center justify-center">
                    <svg viewBox="0 0 300 60" className="w-full h-full max-w-[280px]">
                      <path
                        d="M 20 40 C 40 10, 60 10, 80 35 C 100 60, 110 20, 130 30 C 150 40, 160 15, 180 25 C 200 35, 210 20, 230 30 C 250 40, 260 25, 280 30"
                        fill="none" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round"
                        style={{ strokeDasharray: "none" }}
                      />
                      <text x="150" y="55" textAnchor="middle" className="text-[10px] fill-stone-400">
                        {data.firstName} {data.lastName}
                      </text>
                    </svg>
                  </div>
                </div>
              ) : (
                <SignaturePad
                  key={programId}
                  name={`${data.firstName} ${data.lastName}`}
                  onSign={() => onSign(programId)}
                />
              )}
            </div>
            <div>
              <p className="text-xs text-stone-400 mb-2">Date</p>
              <div className="border border-stone-200 rounded-xl p-4 h-[88px] flex items-center justify-center">
                <p className="text-sm text-stone-600">{new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
