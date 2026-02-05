import { useState, useMemo, useCallback } from "react";
import {
  User, Users, DollarSign, Home, FileText, CheckCircle2, XCircle,
  AlertCircle, ChevronRight, ChevronLeft, Plus, Trash2, ArrowRight,
  Phone, Mail, MapPin, Baby, GraduationCap, Heart, Zap, Utensils,
  Smartphone, BookOpen, Calculator, Shield, HelpCircle, Printer,
  CircleDot, Check, Minus
} from "lucide-react";

// ─── CONSTANTS ──────────────────────────────────────────────────────────────

const FPL_2024 = {
  base: 15060, increment: 5380,
  get: (size) => 15060 + (Math.max(1, size) - 1) * 5380,
};

const CA_SMI_60 = {
  1: 30798, 2: 40266, 3: 49734, 4: 59202, 5: 68670, 6: 78138,
  get: (size) => size <= 6 ? CA_SMI_60[size] : CA_SMI_60[6] + (size - 6) * 9468,
};

const SOCAL_COUNTIES = [
  "Imperial", "Kern", "Los Angeles", "Orange", "Riverside",
  "San Bernardino", "San Diego", "San Luis Obispo", "Santa Barbara", "Ventura"
];

const PROGRAMS = [
  { id: "calfresh", name: "CalFresh (SNAP)", icon: Utensils, color: "#059669", desc: "Food assistance" },
  { id: "medical", name: "Medi-Cal", icon: Heart, color: "#0891B2", desc: "Health coverage" },
  { id: "eitc", name: "CalEITC + Federal EITC", icon: DollarSign, color: "#7C3AED", desc: "Tax credits for workers" },
  { id: "wic", name: "WIC", icon: Baby, color: "#DB2777", desc: "Nutrition for women & children" },
  { id: "liheap", name: "LIHEAP", icon: Zap, color: "#EA580C", desc: "Energy bill assistance" },
  { id: "care", name: "CARE / FERA", icon: Zap, color: "#CA8A04", desc: "Utility rate discounts" },
  { id: "schoolmeals", name: "Free/Reduced School Meals", icon: Utensils, color: "#16A34A", desc: "School breakfast & lunch" },
  { id: "calworks", name: "CalWORKs (TANF)", icon: Shield, color: "#2563EB", desc: "Cash assistance for families" },
  { id: "ctc", name: "Child Tax Credit", icon: DollarSign, color: "#4F46E5", desc: "Federal tax credit per child" },
  { id: "lifeline", name: "Lifeline", icon: Smartphone, color: "#0D9488", desc: "Phone & internet discount" },
  { id: "headstart", name: "Head Start / State Preschool", icon: BookOpen, color: "#C026D3", desc: "Early childhood education" },
  { id: "vita", name: "Free Tax Prep (VITA/TCE)", icon: Calculator, color: "#64748B", desc: "Free tax filing help" },
];

const EITC_LIMITS_2024 = {
  0: { single: 18591, married: 25511 },
  1: { single: 49084, married: 56004 },
  2: { single: 55768, married: 62688 },
  3: { single: 59899, married: 66819 },
};

const RELATIONSHIPS = [
  "Spouse", "Child", "Stepchild", "Grandchild", "Parent", "Grandparent",
  "Sibling", "Aunt/Uncle", "Niece/Nephew", "Cousin", "Foster Child",
  "Unrelated Adult", "Unrelated Child", "Other"
];

// ─── UTILITY FUNCTIONS ──────────────────────────────────────────────────────

const calcAge = (dob) => {
  if (!dob) return null;
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

const fmtCurrency = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const pctFPL = (annualIncome, hhSize) => {
  const fpl = FPL_2024.get(hhSize);
  return fpl > 0 ? Math.round((annualIncome / fpl) * 100) : 0;
};

const sumIncome = (d) => {
  const fields = [
    "employmentIncome", "selfEmploymentIncome", "ssiIncome", "ssdiIncome",
    "socialSecurityIncome", "unemploymentIncome", "childSupportIncome",
    "alimonyIncome", "pensionIncome", "rentalIncome", "investmentIncome", "otherIncome"
  ];
  return fields.reduce((s, f) => s + (parseFloat(d[f]) || 0), 0);
};

const getEarnedIncome = (d) =>
  (parseFloat(d.employmentIncome) || 0) + (parseFloat(d.selfEmploymentIncome) || 0);

const getHHSize = (d) => 1 + (d.householdMembers?.length || 0);

const getChildrenUnder = (members, maxAge) =>
  members.filter((m) => {
    const age = calcAge(m.dob);
    const rel = (m.relationship || "").toLowerCase();
    return age !== null && age < maxAge && (rel.includes("child") || rel.includes("foster") || rel === "grandchild" || rel === "stepchild");
  });

const getSchoolAgeChildren = (members) =>
  members.filter((m) => {
    const age = calcAge(m.dob);
    return age !== null && age >= 5 && age <= 18 && m.schoolEnrolled;
  });

const isChildRelationship = (rel) => {
  const r = (rel || "").toLowerCase();
  return r.includes("child") || r === "grandchild" || r === "stepchild" || r === "foster child";
};

// ─── ELIGIBILITY ENGINE ─────────────────────────────────────────────────────

const checkEligibility = (data) => {
  const hhSize = getHHSize(data);
  const monthlyIncome = sumIncome(data);
  const annualIncome = monthlyIncome * 12;
  const earnedMonthly = getEarnedIncome(data);
  const earnedAnnual = earnedMonthly * 12;
  const fpl = FPL_2024.get(hhSize);
  const pct = pctFPL(annualIncome, hhSize);
  const members = data.householdMembers || [];
  const applicantAge = calcAge(data.dob);
  const childrenUnder5 = getChildrenUnder(members, 5);
  const childrenUnder18 = getChildrenUnder(members, 18);
  const childrenUnder17 = getChildrenUnder(members, 17);
  const schoolChildren = getSchoolAgeChildren(members);
  const isCitizen = data.citizenship === "us_citizen" || data.citizenship === "permanent_resident";
  const isQualifiedImmigrant = data.citizenship === "qualified_immigrant";
  const hasIncome = monthlyIncome > 0;

  const results = {};

  // CalFresh (SNAP)
  {
    const eligible = pct <= 200;
    const citizenOk = isCitizen || isQualifiedImmigrant;
    const reasons = [];
    const issues = [];
    if (eligible) reasons.push(`Gross income at ${pct}% FPL (limit: 200%)`);
    else issues.push(`Gross income at ${pct}% FPL exceeds 200% limit`);
    if (!citizenOk && data.citizenship) issues.push("May need qualified immigration status");
    if (!data.citizenship) issues.push("Citizenship status needed");
    if (!hasIncome && !data.employmentIncome) reasons.push("Income information may be incomplete");
    results.calfresh = {
      status: !data.dob || !hasIncome && !data.employmentIncome ? "needs_info" : eligible && (citizenOk || !data.citizenship) ? "likely" : !eligible ? "unlikely" : "possible",
      pctFPL: pct,
      reasons, issues,
      benefit: `Up to ${fmtCurrency(hhSize === 1 ? 291 : hhSize === 2 ? 535 : hhSize === 3 ? 766 : hhSize === 4 ? 973 : 1000)}/mo`
    };
  }

  // Medi-Cal
  {
    const adultLimit = 138;
    const childLimit = 266;
    const pregnantLimit = 213;
    const hasKids = childrenUnder18.length > 0;
    const adultEligible = pct <= adultLimit;
    const kidsEligible = hasKids && pct <= childLimit;
    const pregnantEligible = data.isPregnant && pct <= pregnantLimit;
    const anyEligible = adultEligible || kidsEligible || pregnantEligible;
    const reasons = [];
    const issues = [];
    if (adultEligible) reasons.push(`Adult income at ${pct}% FPL (limit: 138%)`);
    if (kidsEligible) reasons.push(`Children eligible up to 266% FPL`);
    if (pregnantEligible) reasons.push(`Pregnant — eligible up to 213% FPL`);
    if (!anyEligible && hasIncome) issues.push(`Income at ${pct}% FPL may exceed limits`);
    results.medical = {
      status: !hasIncome && !data.employmentIncome ? "needs_info" : anyEligible ? "likely" : "unlikely",
      pctFPL: pct, reasons, issues,
      benefit: "Free or low-cost health coverage"
    };
  }

  // EITC
  {
    const qualifyingChildren = Math.min(childrenUnder18.length, 3);
    const bracket = EITC_LIMITS_2024[qualifyingChildren] || EITC_LIMITS_2024[3];
    const isMarried = data.filingStatus === "married_joint";
    const limit = isMarried ? bracket.married : bracket.single;
    const hasEarned = earnedAnnual > 0;
    const incomeOk = earnedAnnual <= limit && earnedAnnual > 0;
    const investOk = (parseFloat(data.investmentIncome) || 0) * 12 <= 11600;
    const reasons = [];
    const issues = [];
    if (hasEarned) reasons.push(`Has earned income: ${fmtCurrency(earnedAnnual)}/yr`);
    else issues.push("Need earned income to qualify");
    if (incomeOk) reasons.push(`Income within limit (${fmtCurrency(limit)})`);
    else if (hasEarned) issues.push(`Income may exceed limit of ${fmtCurrency(limit)}`);
    if (!investOk) issues.push("Investment income may exceed $11,600 limit");
    if (qualifyingChildren > 0) reasons.push(`${qualifyingChildren} qualifying child${qualifyingChildren > 1 ? "ren" : ""}`);
    results.eitc = {
      status: !hasEarned ? "unlikely" : incomeOk && investOk ? "likely" : "needs_info",
      reasons, issues,
      benefit: `Up to ${fmtCurrency(qualifyingChildren === 0 ? 632 : qualifyingChildren === 1 ? 4213 : qualifyingChildren === 2 ? 6960 : 7830)} tax credit`
    };
  }

  // WIC
  {
    const hasYoungChildren = childrenUnder5.length > 0;
    const isPregnantOrBF = data.isPregnant || data.isBreastfeeding;
    const incomeOk = pct <= 185;
    const categoricalElig = data.currentPrograms?.some(p => ["calfresh", "medical", "calworks"].includes(p));
    const eligible = (hasYoungChildren || isPregnantOrBF) && (incomeOk || categoricalElig);
    const reasons = [];
    const issues = [];
    if (hasYoungChildren) reasons.push(`${childrenUnder5.length} child${childrenUnder5.length > 1 ? "ren" : ""} under 5`);
    if (isPregnantOrBF) reasons.push(data.isPregnant ? "Pregnant" : "Breastfeeding");
    if (incomeOk) reasons.push(`Income at ${pct}% FPL (limit: 185%)`);
    if (categoricalElig) reasons.push("Categorically eligible via other programs");
    if (!hasYoungChildren && !isPregnantOrBF) issues.push("Need children under 5 or pregnancy/breastfeeding");
    if (!incomeOk && !categoricalElig) issues.push(`Income at ${pct}% FPL exceeds 185% limit`);
    results.wic = {
      status: (!hasYoungChildren && !isPregnantOrBF) ? "unlikely" : eligible ? "likely" : "possible",
      pctFPL: pct, reasons, issues,
      benefit: "Nutrition benefits, education, & referrals"
    };
  }

  // LIHEAP
  {
    const smi60 = CA_SMI_60.get(hhSize);
    const fpl200 = fpl * 2;
    const limit = Math.max(smi60, fpl200);
    const incomeOk = annualIncome <= limit;
    const hasUtility = parseFloat(data.electricBill) > 0 || parseFloat(data.gasBill) > 0;
    const reasons = [];
    const issues = [];
    if (incomeOk) reasons.push(`Income within limit (${fmtCurrency(limit)}/yr)`);
    else issues.push(`Income may exceed limit of ${fmtCurrency(limit)}/yr`);
    if (hasUtility) reasons.push("Pays home energy costs");
    else issues.push("Must pay home energy costs");
    results.liheap = {
      status: !hasIncome && !data.employmentIncome ? "needs_info" : incomeOk ? "likely" : "unlikely",
      reasons, issues,
      benefit: "One-time energy bill assistance"
    };
  }

  // CARE / FERA
  {
    const careOk = pct <= 200;
    const feraOk = pct > 200 && pct <= 250 && hhSize >= 3;
    const hasUtilityAcct = data.isUtilityAccountHolder;
    const reasons = [];
    const issues = [];
    if (careOk) reasons.push(`CARE: Income at ${pct}% FPL (limit: 200%)`);
    else if (feraOk) reasons.push(`FERA: Income ${pct}% FPL, household of ${hhSize} (need 200-250% FPL, 3+ members)`);
    else issues.push(`Income at ${pct}% FPL — CARE needs ≤200%, FERA needs 200-250% with 3+ members`);
    if (hasUtilityAcct) reasons.push("Is utility account holder");
    results.care = {
      status: !hasIncome && !data.employmentIncome ? "needs_info" : (careOk || feraOk) ? "likely" : "unlikely",
      pctFPL: pct, reasons, issues,
      benefit: careOk ? "~30% electric/20% gas discount (CARE)" : feraOk ? "~18% electric discount (FERA)" : "Utility rate discount"
    };
  }

  // Free/Reduced School Meals
  {
    const hasSchoolKids = schoolChildren.length > 0 || childrenUnder18.some(c => { const a = calcAge(c.dob); return a >= 5 && a <= 18; });
    const freeOk = pct <= 130;
    const reducedOk = pct <= 185;
    const categoricalElig = data.currentPrograms?.some(p => ["calfresh", "calworks"].includes(p));
    const reasons = [];
    const issues = [];
    if (hasSchoolKids) reasons.push("Has school-age children");
    else issues.push("Need school-age children enrolled in school");
    if (freeOk) reasons.push(`Free meals: Income at ${pct}% FPL (limit: 130%)`);
    else if (reducedOk) reasons.push(`Reduced meals: Income at ${pct}% FPL (limit: 185%)`);
    else issues.push(`Income at ${pct}% FPL exceeds 185% limit`);
    if (categoricalElig) reasons.push("Categorically eligible via CalFresh/CalWORKs");
    results.schoolmeals = {
      status: !hasSchoolKids ? "unlikely" : (freeOk || reducedOk || categoricalElig) ? "likely" : "unlikely",
      pctFPL: pct, reasons, issues,
      benefit: freeOk || categoricalElig ? "Free school meals" : reducedOk ? "Reduced-price school meals" : "Free or reduced-price meals"
    };
  }

  // CalWORKs
  {
    const hasMinorChildren = childrenUnder18.length > 0;
    const citizenOk = isCitizen || isQualifiedImmigrant;
    const incomeOk = pct <= 130;
    const totalAssets = (parseFloat(data.checkingBalance) || 0) + (parseFloat(data.savingsBalance) || 0) + (parseFloat(data.otherAssets) || 0);
    const assetsOk = totalAssets <= 10000;
    const reasons = [];
    const issues = [];
    if (hasMinorChildren) reasons.push(`${childrenUnder18.length} child${childrenUnder18.length > 1 ? "ren" : ""} under 18`);
    else issues.push("Need children under 18 in household");
    if (incomeOk) reasons.push(`Income at ~${pct}% FPL`);
    else issues.push(`Income at ${pct}% FPL may exceed CalWORKs limits`);
    if (assetsOk) reasons.push(`Assets: ${fmtCurrency(totalAssets)} (limit: $10,000)`);
    else issues.push(`Assets ${fmtCurrency(totalAssets)} may exceed $10,000 limit`);
    if (!citizenOk && data.citizenship) issues.push("May need qualified immigration status");
    results.calworks = {
      status: !hasMinorChildren ? "unlikely" : incomeOk && assetsOk && (citizenOk || !data.citizenship) ? "likely" : "possible",
      pctFPL: pct, reasons, issues,
      benefit: "Monthly cash assistance + services"
    };
  }

  // Child Tax Credit
  {
    const qualifyingKids = childrenUnder17.length;
    const isMarried = data.filingStatus === "married_joint";
    const phaseOut = isMarried ? 400000 : 200000;
    const incomeOk = annualIncome <= phaseOut;
    const reasons = [];
    const issues = [];
    if (qualifyingKids > 0) reasons.push(`${qualifyingKids} qualifying child${qualifyingKids > 1 ? "ren" : ""} under 17`);
    else issues.push("Need children under 17 with SSN");
    if (incomeOk) reasons.push(`Income within phase-out threshold`);
    else issues.push(`Income may exceed phase-out of ${fmtCurrency(phaseOut)}`);
    results.ctc = {
      status: qualifyingKids === 0 ? "unlikely" : incomeOk ? "likely" : "possible",
      reasons, issues,
      benefit: `Up to ${fmtCurrency(qualifyingKids * 2000)}/yr`
    };
  }

  // Lifeline
  {
    const incomeOk = pct <= 135;
    const categoricalElig = data.currentPrograms?.some(p => ["calfresh", "medical", "calworks", "ssi"].includes(p));
    const reasons = [];
    const issues = [];
    if (incomeOk) reasons.push(`Income at ${pct}% FPL (limit: 135%)`);
    if (categoricalElig) reasons.push("Categorically eligible via other programs");
    if (!incomeOk && !categoricalElig) issues.push(`Income at ${pct}% FPL exceeds 135% limit and no qualifying programs`);
    results.lifeline = {
      status: !hasIncome && !data.employmentIncome ? "needs_info" : (incomeOk || categoricalElig) ? "likely" : "unlikely",
      pctFPL: pct, reasons, issues,
      benefit: "$9.25/mo phone + $30/mo internet discount"
    };
  }

  // Head Start / Early Head Start / State Preschool
  {
    const childrenUnder3 = getChildrenUnder(members, 3);
    const children3to5 = childrenUnder5.filter(c => calcAge(c.dob) >= 3);
    const hsIncomeOk = pct <= 100;
    const spIncomeOk = pct <= 250;
    const hasFoster = members.some(m => (m.relationship || "").toLowerCase().includes("foster"));
    const reasons = [];
    const issues = [];
    if (childrenUnder3.length > 0 && hsIncomeOk) reasons.push(`Early Head Start: ${childrenUnder3.length} child under 3, income at ${pct}% FPL`);
    if (children3to5.length > 0 && hsIncomeOk) reasons.push(`Head Start: ${children3to5.length} child ages 3-5, income at ${pct}% FPL`);
    if (children3to5.length > 0 && spIncomeOk) reasons.push(`State Preschool: income eligible`);
    if (data.isPregnant && hsIncomeOk) reasons.push("Pregnant — eligible for Early Head Start");
    if (hasFoster) reasons.push("Foster children have priority");
    if (childrenUnder5.length === 0 && !data.isPregnant) issues.push("Need children under 5 or pregnancy");
    if (!hsIncomeOk && !spIncomeOk) issues.push(`Income at ${pct}% FPL may exceed limits`);
    const eligible = (childrenUnder5.length > 0 || data.isPregnant) && (hsIncomeOk || spIncomeOk);
    results.headstart = {
      status: (childrenUnder5.length === 0 && !data.isPregnant) ? "unlikely" : eligible ? "likely" : "possible",
      pctFPL: pct, reasons, issues,
      benefit: "Free early childhood education & services"
    };
  }

  // VITA / TCE
  {
    const vitaOk = annualIncome <= 67000;
    const tceAge = applicantAge !== null && applicantAge >= 60;
    const reasons = [];
    const issues = [];
    if (vitaOk) reasons.push(`VITA: Income ${fmtCurrency(annualIncome)}/yr (limit: $67,000)`);
    else issues.push(`Income ${fmtCurrency(annualIncome)}/yr exceeds VITA limit of $67,000`);
    if (tceAge) reasons.push("TCE: Age 60+ eligible");
    if (data.needsTaxHelp) reasons.push("Has indicated need for tax preparation help");
    results.vita = {
      status: vitaOk || tceAge ? "likely" : "unlikely",
      reasons, issues,
      benefit: "Free tax return preparation"
    };
  }

  return results;
};

// ─── REUSABLE COMPONENTS ────────────────────────────────────────────────────

const Input = ({ label, value, onChange, type = "text", placeholder, prefix, required, half, note }) => (
  <div className={`${half ? "w-full sm:w-[calc(50%-0.5rem)]" : "w-full"}`}>
    <label className="block text-sm font-medium text-stone-600 mb-1.5">
      {label} {required && <span className="text-amber-600">*</span>}
    </label>
    <div className="relative">
      {prefix && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">{prefix}</span>
      )}
      <input
        type={type}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800
          placeholder:text-stone-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none
          transition-all ${prefix ? "pl-7" : ""}`}
      />
    </div>
    {note && <p className="text-xs text-stone-400 mt-1">{note}</p>}
  </div>
);

const Select = ({ label, value, onChange, options, required, half, placeholder }) => (
  <div className={`${half ? "w-full sm:w-[calc(50%-0.5rem)]" : "w-full"}`}>
    <label className="block text-sm font-medium text-stone-600 mb-1.5">
      {label} {required && <span className="text-amber-600">*</span>}
    </label>
    <select
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800
        focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition-all appearance-none
        bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2378716c%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_8px_center] bg-no-repeat"
    >
      <option value="">{placeholder || "Select..."}</option>
      {options.map((o) => (
        <option key={typeof o === "string" ? o : o.value} value={typeof o === "string" ? o : o.value}>
          {typeof o === "string" ? o : o.label}
        </option>
      ))}
    </select>
  </div>
);

const Toggle = ({ label, checked, onChange, desc }) => (
  <label className="flex items-start gap-3 cursor-pointer group py-1">
    <div className={`relative mt-0.5 w-10 h-6 rounded-full transition-colors flex-shrink-0
      ${checked ? "bg-teal-600" : "bg-stone-200"}`}
      onClick={() => onChange(!checked)}
    >
      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform
        ${checked ? "translate-x-5" : "translate-x-1"}`} />
    </div>
    <div>
      <span className="text-sm font-medium text-stone-700">{label}</span>
      {desc && <p className="text-xs text-stone-400 mt-0.5">{desc}</p>}
    </div>
  </label>
);

const Checkbox = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-2.5 cursor-pointer py-0.5">
    <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 transition-colors border
      ${checked ? "bg-teal-600 border-teal-600" : "bg-white border-stone-300"}`}
      onClick={() => onChange(!checked)}
    >
      {checked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
    </div>
    <span className="text-sm text-stone-700">{label}</span>
  </label>
);

const SectionTitle = ({ children, sub }) => (
  <div className="mb-5">
    <h3 className="text-lg font-semibold text-stone-800" style={{ fontFamily: "'Instrument Serif', serif" }}>
      {children}
    </h3>
    {sub && <p className="text-sm text-stone-400 mt-1">{sub}</p>}
  </div>
);

const StatusBadge = ({ status }) => {
  const config = {
    likely: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", label: "Likely Eligible", icon: CheckCircle2 },
    possible: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", label: "Possibly Eligible", icon: AlertCircle },
    unlikely: { bg: "bg-stone-50", text: "text-stone-500", border: "border-stone-200", label: "Likely Ineligible", icon: XCircle },
    needs_info: { bg: "bg-sky-50", text: "text-sky-600", border: "border-sky-200", label: "Needs More Info", icon: HelpCircle },
  };
  const c = config[status] || config.needs_info;
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${c.bg} ${c.text} ${c.border}`}>
      <Icon className="w-3 h-3" />
      {c.label}
    </span>
  );
};

// ─── FORM SECTIONS ──────────────────────────────────────────────────────────

const PersonalSection = ({ data, update }) => (
  <div>
    <SectionTitle sub="Basic information about the primary applicant">Applicant Information</SectionTitle>
    <div className="flex flex-wrap gap-4">
      <Input label="First Name" value={data.firstName} onChange={(v) => update("firstName", v)} required half />
      <Input label="Last Name" value={data.lastName} onChange={(v) => update("lastName", v)} required half />
      <Input label="Middle Name" value={data.middleName} onChange={(v) => update("middleName", v)} half />
      <Input label="Date of Birth" type="date" value={data.dob} onChange={(v) => update("dob", v)} required half />
      <Input label="SSN or ITIN" value={data.ssn} onChange={(v) => update("ssn", v)} placeholder="XXX-XX-XXXX" half
        note="Required for CalFresh, Medi-Cal, CalWORKs, tax credits" />
      <Select label="Gender" value={data.gender} onChange={(v) => update("gender", v)} half
        options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }, { value: "nonbinary", label: "Non-binary" }, { value: "other", label: "Other/Prefer not to say" }]} />
      <Select label="Citizenship / Immigration Status" value={data.citizenship} onChange={(v) => update("citizenship", v)} required half
        options={[
          { value: "us_citizen", label: "U.S. Citizen" },
          { value: "permanent_resident", label: "Permanent Resident (Green Card)" },
          { value: "qualified_immigrant", label: "Qualified Immigrant" },
          { value: "undocumented", label: "Undocumented" },
          { value: "daca", label: "DACA" },
          { value: "refugee_asylee", label: "Refugee / Asylee" },
          { value: "other", label: "Other" },
        ]} />
      <Select label="Marital Status" value={data.maritalStatus} onChange={(v) => update("maritalStatus", v)} half
        options={["Single", "Married", "Divorced", "Separated", "Widowed", "Domestic Partner"]} />
      <Select label="Tax Filing Status" value={data.filingStatus} onChange={(v) => update("filingStatus", v)} half
        options={[
          { value: "single", label: "Single" },
          { value: "married_joint", label: "Married Filing Jointly" },
          { value: "married_separate", label: "Married Filing Separately" },
          { value: "head_of_household", label: "Head of Household" },
        ]} />
      <Input label="Preferred Language" value={data.language} onChange={(v) => update("language", v)} half placeholder="English" />
    </div>

    <div className="mt-8">
      <SectionTitle sub="Southern California address">Address & Contact</SectionTitle>
      <div className="flex flex-wrap gap-4">
        <Input label="Street Address" value={data.street} onChange={(v) => update("street", v)} required />
        <Input label="Apt / Unit" value={data.unit} onChange={(v) => update("unit", v)} half />
        <Input label="City" value={data.city} onChange={(v) => update("city", v)} required half />
        <Select label="County" value={data.county} onChange={(v) => update("county", v)} required half
          options={SOCAL_COUNTIES} placeholder="Select county..." />
        <Input label="ZIP Code" value={data.zip} onChange={(v) => update("zip", v)} required half placeholder="92688" />
        <Input label="Phone" value={data.phone} onChange={(v) => update("phone", v)} half placeholder="(555) 123-4567" type="tel" />
        <Input label="Email" value={data.email} onChange={(v) => update("email", v)} half placeholder="name@email.com" type="email" />
      </div>
    </div>
  </div>
);

const HouseholdSection = ({ data, update }) => {
  const members = data.householdMembers || [];

  const addMember = () => {
    update("householdMembers", [...members, {
      id: Date.now(), firstName: "", lastName: "", dob: "", relationship: "",
      gender: "", citizenship: "", ssn: "", isDisabled: false, isStudent: false,
      isPregnant: false, schoolEnrolled: false,
    }]);
  };

  const updateMember = (idx, field, value) => {
    const updated = [...members];
    updated[idx] = { ...updated[idx], [field]: value };
    update("householdMembers", updated);
  };

  const removeMember = (idx) => {
    update("householdMembers", members.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <SectionTitle sub={`Total household size: ${getHHSize(data)} (applicant + ${members.length} member${members.length !== 1 ? "s" : ""})`}>
        Household Members
      </SectionTitle>
      <p className="text-sm text-stone-500 mb-4">
        Include everyone who lives with and shares meals with the applicant. Household size affects eligibility for most programs.
      </p>

      {members.map((m, i) => (
        <div key={m.id || i} className="border border-stone-200 rounded-xl p-4 mb-4 bg-stone-50/50">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-semibold text-stone-700">Member {i + 1}{m.firstName ? ` — ${m.firstName}` : ""}</h4>
            <button onClick={() => removeMember(i)}
              className="text-stone-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-3">
            <Input label="First Name" value={m.firstName} onChange={(v) => updateMember(i, "firstName", v)} half />
            <Input label="Last Name" value={m.lastName} onChange={(v) => updateMember(i, "lastName", v)} half />
            <Input label="Date of Birth" type="date" value={m.dob} onChange={(v) => updateMember(i, "dob", v)} half />
            <Select label="Relationship to Applicant" value={m.relationship} onChange={(v) => updateMember(i, "relationship", v)} half
              options={RELATIONSHIPS} />
            <Select label="Gender" value={m.gender} onChange={(v) => updateMember(i, "gender", v)} half
              options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }, { value: "nonbinary", label: "Non-binary" }]} />
            <Select label="Citizenship" value={m.citizenship} onChange={(v) => updateMember(i, "citizenship", v)} half
              options={[
                { value: "us_citizen", label: "U.S. Citizen" },
                { value: "permanent_resident", label: "Permanent Resident" },
                { value: "qualified_immigrant", label: "Qualified Immigrant" },
                { value: "undocumented", label: "Undocumented" },
                { value: "other", label: "Other" },
              ]} />
            <Input label="SSN" value={m.ssn} onChange={(v) => updateMember(i, "ssn", v)} half placeholder="If applicable" />
            <div className="w-full flex flex-wrap gap-x-6 gap-y-2 mt-1">
              <Toggle label="Disabled" checked={m.isDisabled} onChange={(v) => updateMember(i, "isDisabled", v)} />
              <Toggle label="Student" checked={m.isStudent} onChange={(v) => updateMember(i, "isStudent", v)} />
              <Toggle label="Pregnant" checked={m.isPregnant} onChange={(v) => updateMember(i, "isPregnant", v)} />
              <Toggle label="Enrolled in School (K-12)" checked={m.schoolEnrolled} onChange={(v) => updateMember(i, "schoolEnrolled", v)} />
            </div>
          </div>
        </div>
      ))}

      <button onClick={addMember}
        className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-200
          text-stone-500 py-3 hover:border-teal-400 hover:text-teal-600 hover:bg-teal-50/30 transition-all text-sm font-medium">
        <Plus className="w-4 h-4" /> Add Household Member
      </button>
    </div>
  );
};

const IncomeSection = ({ data, update }) => (
  <div>
    <SectionTitle sub="Enter all monthly gross (before tax) income for the entire household">Income & Employment</SectionTitle>
    <div className="space-y-6">
      <div>
        <h4 className="text-sm font-semibold text-stone-700 mb-3 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-teal-500" /> Earned Income
        </h4>
        <div className="flex flex-wrap gap-4">
          <Input label="Employment / Wages" value={data.employmentIncome} onChange={(v) => update("employmentIncome", v)}
            type="number" prefix="$" placeholder="0" half note="Monthly gross from all jobs" />
          <Input label="Self-Employment" value={data.selfEmploymentIncome} onChange={(v) => update("selfEmploymentIncome", v)}
            type="number" prefix="$" placeholder="0" half note="Monthly net self-employment income" />
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-stone-700 mb-3 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Benefits & Government Income
        </h4>
        <div className="flex flex-wrap gap-4">
          <Input label="SSI" value={data.ssiIncome} onChange={(v) => update("ssiIncome", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="SSDI" value={data.ssdiIncome} onChange={(v) => update("ssdiIncome", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Social Security" value={data.socialSecurityIncome} onChange={(v) => update("socialSecurityIncome", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Unemployment" value={data.unemploymentIncome} onChange={(v) => update("unemploymentIncome", v)} type="number" prefix="$" placeholder="0" half />
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-stone-700 mb-3 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-violet-500" /> Other Income
        </h4>
        <div className="flex flex-wrap gap-4">
          <Input label="Child Support Received" value={data.childSupportIncome} onChange={(v) => update("childSupportIncome", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Alimony Received" value={data.alimonyIncome} onChange={(v) => update("alimonyIncome", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Pension / Retirement" value={data.pensionIncome} onChange={(v) => update("pensionIncome", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Rental Income" value={data.rentalIncome} onChange={(v) => update("rentalIncome", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Investment Income" value={data.investmentIncome} onChange={(v) => update("investmentIncome", v)} type="number" prefix="$" placeholder="0" half
            note="Dividends, interest, capital gains" />
          <Input label="Other Income" value={data.otherIncome} onChange={(v) => update("otherIncome", v)} type="number" prefix="$" placeholder="0" half />
        </div>
      </div>
      <div className="bg-teal-50 border border-teal-100 rounded-xl p-4">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-teal-800">Total Monthly Household Income</span>
          <span className="text-lg font-bold text-teal-900">{fmtCurrency(sumIncome(data))}</span>
        </div>
        <div className="flex justify-between items-center mt-1">
          <span className="text-xs text-teal-600">Annual estimate</span>
          <span className="text-sm text-teal-700">{fmtCurrency(sumIncome(data) * 12)}</span>
        </div>
        <div className="flex justify-between items-center mt-1">
          <span className="text-xs text-teal-600">% of Federal Poverty Level (HH of {getHHSize(data)})</span>
          <span className="text-sm text-teal-700">{pctFPL(sumIncome(data) * 12, getHHSize(data))}% FPL</span>
        </div>
      </div>
    </div>
  </div>
);

const HousingSection = ({ data, update }) => (
  <div>
    <SectionTitle sub="Housing costs, utilities, and other expenses">Housing & Expenses</SectionTitle>
    <div className="space-y-6">
      <div>
        <h4 className="text-sm font-semibold text-stone-700 mb-3">Housing</h4>
        <div className="flex flex-wrap gap-4">
          <Select label="Housing Type" value={data.housingType} onChange={(v) => update("housingType", v)} half
            options={[
              { value: "rent", label: "Renting" },
              { value: "own", label: "Own/Mortgage" },
              { value: "homeless", label: "Homeless/Unhoused" },
              { value: "living_with_others", label: "Living with others (no rent)" },
              { value: "subsidized", label: "Subsidized housing" },
              { value: "other", label: "Other" },
            ]} />
          {data.housingType === "rent" && (
            <Input label="Monthly Rent" value={data.monthlyRent} onChange={(v) => update("monthlyRent", v)} type="number" prefix="$" placeholder="0" half />
          )}
          {data.housingType === "own" && (
            <>
              <Input label="Monthly Mortgage" value={data.monthlyMortgage} onChange={(v) => update("monthlyMortgage", v)} type="number" prefix="$" placeholder="0" half />
              <Input label="Property Tax (monthly)" value={data.propertyTax} onChange={(v) => update("propertyTax", v)} type="number" prefix="$" placeholder="0" half />
              <Input label="Home Insurance (monthly)" value={data.homeInsurance} onChange={(v) => update("homeInsurance", v)} type="number" prefix="$" placeholder="0" half />
            </>
          )}
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-stone-700 mb-3">Utilities</h4>
        <div className="flex flex-wrap gap-4">
          <Input label="Electric Bill" value={data.electricBill} onChange={(v) => update("electricBill", v)} type="number" prefix="$" placeholder="0" half note="Monthly average" />
          <Input label="Gas Bill" value={data.gasBill} onChange={(v) => update("gasBill", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Water / Sewer" value={data.waterBill} onChange={(v) => update("waterBill", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Phone" value={data.phoneBill} onChange={(v) => update("phoneBill", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Internet" value={data.internetBill} onChange={(v) => update("internetBill", v)} type="number" prefix="$" placeholder="0" half />
          <Select label="Utility Provider" value={data.utilityProvider} onChange={(v) => update("utilityProvider", v)} half
            options={["Southern California Edison (SCE)", "SoCalGas", "San Diego Gas & Electric (SDG&E)", "Los Angeles DWP (LADWP)", "Pacific Gas & Electric (PG&E)", "Other"]} />
          <div className="w-full">
            <Toggle label="Account holder for utility bill" checked={data.isUtilityAccountHolder}
              onChange={(v) => update("isUtilityAccountHolder", v)}
              desc="Required for CARE/FERA and Lifeline" />
          </div>
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-stone-700 mb-3">Other Expenses</h4>
        <div className="flex flex-wrap gap-4">
          <Input label="Childcare Costs" value={data.childcareCost} onChange={(v) => update("childcareCost", v)} type="number" prefix="$" placeholder="0" half note="Monthly out-of-pocket" />
          <Input label="Medical Expenses" value={data.medicalExpenses} onChange={(v) => update("medicalExpenses", v)} type="number" prefix="$" placeholder="0" half note="For elderly/disabled household members" />
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-stone-700 mb-3">Assets & Resources</h4>
        <div className="flex flex-wrap gap-4">
          <Input label="Checking Account(s)" value={data.checkingBalance} onChange={(v) => update("checkingBalance", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Savings Account(s)" value={data.savingsBalance} onChange={(v) => update("savingsBalance", v)} type="number" prefix="$" placeholder="0" half />
          <Input label="Vehicle Value" value={data.vehicleValue} onChange={(v) => update("vehicleValue", v)} type="number" prefix="$" placeholder="0" half note="Fair market value" />
          <Input label="Other Assets" value={data.otherAssets} onChange={(v) => update("otherAssets", v)} type="number" prefix="$" placeholder="0" half />
        </div>
      </div>
    </div>
  </div>
);

const AdditionalSection = ({ data, update }) => (
  <div>
    <SectionTitle sub="Additional details that affect eligibility for specific programs">Additional Information</SectionTitle>
    <div className="space-y-6">
      <div>
        <h4 className="text-sm font-semibold text-stone-700 mb-3">Health & Family</h4>
        <div className="space-y-2">
          <Toggle label="Applicant is currently pregnant" checked={data.isPregnant} onChange={(v) => update("isPregnant", v)}
            desc="Affects Medi-Cal, WIC, Head Start eligibility" />
          <Toggle label="Applicant is currently breastfeeding" checked={data.isBreastfeeding} onChange={(v) => update("isBreastfeeding", v)}
            desc="Affects WIC eligibility (up to 1 year postpartum)" />
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-stone-700 mb-3">Currently Enrolled Programs</h4>
        <p className="text-xs text-stone-400 mb-3">Some programs provide categorical eligibility for others</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: "calfresh", label: "CalFresh (SNAP)" },
            { id: "medical", label: "Medi-Cal" },
            { id: "calworks", label: "CalWORKs" },
            { id: "ssi", label: "SSI" },
            { id: "wic", label: "WIC" },
            { id: "headstart", label: "Head Start" },
          ].map((p) => (
            <Checkbox key={p.id} label={p.label}
              checked={(data.currentPrograms || []).includes(p.id)}
              onChange={(v) => {
                const curr = data.currentPrograms || [];
                update("currentPrograms", v ? [...curr, p.id] : curr.filter((x) => x !== p.id));
              }} />
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-stone-700 mb-3">Tax Preparation</h4>
        <div className="space-y-2">
          <Toggle label="Needs help with tax preparation" checked={data.needsTaxHelp}
            onChange={(v) => update("needsTaxHelp", v)} desc="For VITA/TCE free tax prep referral" />
          <Toggle label="Has filed taxes this year" checked={data.hasFiledTaxes}
            onChange={(v) => update("hasFiledTaxes", v)} />
        </div>
      </div>
    </div>
  </div>
);

// ─── RESULTS SECTION ────────────────────────────────────────────────────────

const ResultsSection = ({ data, results }) => {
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
    </div>
  );
};

// ─── SIDEBAR ELIGIBILITY PREVIEW ────────────────────────────────────────────

const EligibilitySidebar = ({ results }) => (
  <div className="space-y-1.5">
    <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Live Screening</h4>
    {PROGRAMS.map((p) => {
      const r = results[p.id];
      const status = r?.status || "needs_info";
      const colors = {
        likely: "bg-emerald-500",
        possible: "bg-amber-400",
        unlikely: "bg-stone-300",
        needs_info: "bg-sky-300",
      };
      return (
        <div key={p.id} className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${colors[status]}`} />
          <span className="text-xs text-stone-600 truncate">{p.name.split("(")[0].trim()}</span>
        </div>
      );
    })}
    <div className="mt-3 pt-3 border-t border-stone-100 space-y-1">
      <div className="flex items-center gap-2 text-xs text-stone-400">
        <div className="w-2 h-2 rounded-full bg-emerald-500" /> Likely
      </div>
      <div className="flex items-center gap-2 text-xs text-stone-400">
        <div className="w-2 h-2 rounded-full bg-amber-400" /> Possible
      </div>
      <div className="flex items-center gap-2 text-xs text-stone-400">
        <div className="w-2 h-2 rounded-full bg-sky-300" /> Needs Info
      </div>
      <div className="flex items-center gap-2 text-xs text-stone-400">
        <div className="w-2 h-2 rounded-full bg-stone-300" /> Unlikely
      </div>
    </div>
  </div>
);

// ─── MAIN APP ───────────────────────────────────────────────────────────────

const STEPS = [
  { id: "personal", label: "Applicant", icon: User },
  { id: "household", label: "Household", icon: Users },
  { id: "income", label: "Income", icon: DollarSign },
  { id: "housing", label: "Housing & Expenses", icon: Home },
  { id: "additional", label: "Additional", icon: FileText },
  { id: "results", label: "Results", icon: CheckCircle2 },
];

const INITIAL_DATA = {
  firstName: "", lastName: "", middleName: "", dob: "", ssn: "", gender: "",
  citizenship: "", maritalStatus: "", filingStatus: "", language: "",
  street: "", unit: "", city: "", state: "CA", zip: "", county: "",
  phone: "", email: "",
  householdMembers: [],
  employmentIncome: "", selfEmploymentIncome: "", ssiIncome: "", ssdiIncome: "",
  socialSecurityIncome: "", unemploymentIncome: "", childSupportIncome: "",
  alimonyIncome: "", pensionIncome: "", rentalIncome: "", investmentIncome: "", otherIncome: "",
  housingType: "", monthlyRent: "", monthlyMortgage: "", propertyTax: "", homeInsurance: "",
  electricBill: "", gasBill: "", waterBill: "", phoneBill: "", internetBill: "",
  utilityProvider: "", isUtilityAccountHolder: false,
  childcareCost: "", medicalExpenses: "",
  checkingBalance: "", savingsBalance: "", vehicleValue: "", otherAssets: "",
  isPregnant: false, isBreastfeeding: false, currentPrograms: [],
  needsTaxHelp: false, hasFiledTaxes: false,
};

export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(INITIAL_DATA);

  const update = useCallback((field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const results = useMemo(() => checkEligibility(data), [data]);

  const currentStep = STEPS[step];

  const renderSection = () => {
    switch (currentStep.id) {
      case "personal": return <PersonalSection data={data} update={update} />;
      case "household": return <HouseholdSection data={data} update={update} />;
      case "income": return <IncomeSection data={data} update={update} />;
      case "housing": return <HousingSection data={data} update={update} />;
      case "additional": return <AdditionalSection data={data} update={update} />;
      case "results": return <ResultsSection data={data} results={results} />;
      default: return null;
    }
  };

  const likelyCount = Object.values(results).filter((r) => r.status === "likely").length;

  return (
    <div className="min-h-screen bg-stone-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet" />

      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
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
            <button onClick={() => { setData(INITIAL_DATA); setStep(0); }}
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
          {/* Mobile step indicator */}
          <div className="lg:hidden mb-4">
            <div className="flex items-center gap-1 overflow-x-auto pb-2">
              {STEPS.map((s, i) => (
                <button key={s.id} onClick={() => setStep(i)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all
                    ${i === step ? "bg-teal-600 text-white" : i < step ? "bg-teal-50 text-teal-700" : "bg-stone-100 text-stone-400"}`}>
                  {i < step ? <Check className="w-3 h-3" /> : null}
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Form card */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-8">
            {renderSection()}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-4">
            <button onClick={() => setStep(Math.max(0, step - 1))}
              disabled={step === 0}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                ${step === 0 ? "text-stone-300 cursor-not-allowed" : "text-stone-600 hover:bg-stone-100"}`}>
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            {step < STEPS.length - 1 ? (
              <button onClick={() => setStep(Math.min(STEPS.length - 1, step + 1))}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium bg-teal-600 text-white
                  hover:bg-teal-700 transition-all shadow-sm">
                {step === STEPS.length - 2 ? "View Results" : "Continue"} <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={() => window.print()}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium bg-stone-800 text-white
                  hover:bg-stone-900 transition-all shadow-sm">
                <Printer className="w-4 h-4" /> Print Results
              </button>
            )}
          </div>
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
