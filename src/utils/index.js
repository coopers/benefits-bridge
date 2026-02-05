import { FPL_2024 } from "../constants";

export const calcAge = (dob) => {
  if (!dob) return null;
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

export const fmtCurrency = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export const pctFPL = (annualIncome, hhSize) => {
  const fpl = FPL_2024.get(hhSize);
  return fpl > 0 ? Math.round((annualIncome / fpl) * 100) : 0;
};

export const sumIncome = (d) => {
  const fields = [
    "employmentIncome", "selfEmploymentIncome", "ssiIncome", "ssdiIncome",
    "socialSecurityIncome", "unemploymentIncome", "childSupportIncome",
    "alimonyIncome", "pensionIncome", "rentalIncome", "investmentIncome", "otherIncome"
  ];
  return fields.reduce((s, f) => s + (parseFloat(d[f]) || 0), 0);
};

export const getEarnedIncome = (d) =>
  (parseFloat(d.employmentIncome) || 0) + (parseFloat(d.selfEmploymentIncome) || 0);

export const getHHSize = (d) => 1 + (d.householdMembers?.length || 0);

export const getChildrenUnder = (members, maxAge) =>
  members.filter((m) => {
    const age = calcAge(m.dob);
    const rel = (m.relationship || "").toLowerCase();
    return age !== null && age < maxAge && (rel.includes("child") || rel.includes("foster") || rel === "grandchild" || rel === "stepchild");
  });

export const getSchoolAgeChildren = (members) =>
  members.filter((m) => {
    const age = calcAge(m.dob);
    return age !== null && age >= 5 && age <= 18 && m.schoolEnrolled;
  });

export const isChildRelationship = (rel) => {
  const r = (rel || "").toLowerCase();
  return r.includes("child") || r === "grandchild" || r === "stepchild" || r === "foster child";
};
