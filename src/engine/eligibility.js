import { FPL_2024, CA_SMI_60, EITC_LIMITS_2024 } from "../constants";
import { calcAge, fmtCurrency, pctFPL, sumIncome, getEarnedIncome, getHHSize, getChildrenUnder, getSchoolAgeChildren } from "../utils";

export const checkEligibility = (data) => {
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
