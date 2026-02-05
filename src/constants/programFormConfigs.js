// Per-program form configurations for the sign & submit carousel.
// Each config describes the form ID, agency, which shared sections to show,
// any program-specific fields, and certification text.

const DEFAULT_SECTIONS = ["applicant", "address", "household", "income"];

export const PROGRAM_FORM_CONFIGS = {
  calfresh: {
    formId: "CF-285",
    title: "Application for CalFresh Benefits",
    agency: "California Department of Social Services",
    sections: [...DEFAULT_SECTIONS, "housing"],
    specific: {
      label: "CalFresh — Additional Information",
      fields: [
        { key: "expedited", label: "Expedited Services", getValue: (data) => {
          const rent = parseFloat(data.monthlyRent) || 0;
          const income = parseFloat(data.employmentIncome) || 0;
          const assets = (parseFloat(data.checkingBalance) || 0) + (parseFloat(data.savingsBalance) || 0);
          return (income < 150 && assets < 100) || rent > income ? "May qualify" : "Standard processing";
        }},
        { key: "referral", label: "Referred By", getValue: () => "LA Regional Food Bank — CalFresh Outreach" },
        { key: "intakeMethod", label: "Intake Method", getValue: () => "BenefitsBridge Digital Intake" },
      ],
    },
    certification: "I certify under penalty of perjury that the information provided is true and correct. I understand that I must report changes in my income, address, or household within 10 days. I understand that providing false information may result in criminal prosecution and repayment of benefits received.",
  },

  medical: {
    formId: "MC-210",
    title: "Application for Medi-Cal",
    agency: "California Department of Health Care Services",
    sections: [...DEFAULT_SECTIONS, "housing"],
    specific: {
      label: "Medi-Cal — Health Information",
      fields: [
        { key: "pregnant", label: "Currently Pregnant", getValue: (data) => data.isPregnant ? "Yes" : "No" },
        { key: "disabled", label: "Disability Status", getValue: (data) => {
          const members = data.householdMembers || [];
          const anyDisabled = members.some(m => m.isDisabled);
          return anyDisabled ? "Household member with disability" : "None reported";
        }},
        { key: "currentCoverage", label: "Current Coverage", getValue: () => "None" },
      ],
    },
    certification: "I certify under penalty of perjury that the information I have provided is true and correct. I understand that I must report changes within 10 days. I authorize release of medical information necessary to determine eligibility.",
  },

  eitc: {
    formId: "FTB-3514",
    title: "California Earned Income Tax Credit",
    agency: "Franchise Tax Board",
    sections: ["applicant", "household", "income"],
    specific: {
      label: "EITC — Tax Information",
      fields: [
        { key: "filingStatus", label: "Filing Status", getValue: (data) => {
          const map = { head_of_household: "Head of Household", married_joint: "Married Filing Jointly", single: "Single", married_separate: "Married Filing Separately" };
          return map[data.filingStatus] || data.filingStatus || "—";
        }},
        { key: "hasFiled", label: "Filed Taxes This Year", getValue: (data) => data.hasFiledTaxes ? "Yes" : "Not yet" },
        { key: "taxHelp", label: "Needs Tax Prep Help", getValue: (data) => data.needsTaxHelp ? "Yes" : "No" },
      ],
    },
    certification: "I declare under penalty of perjury that the information provided is true, correct, and complete. I understand that my eligibility will be verified against tax records.",
  },

  wic: {
    formId: "WIC-1",
    title: "WIC Program Application",
    agency: "California Department of Public Health — WIC Division",
    sections: ["applicant", "address", "household", "income"],
    specific: {
      label: "WIC — Nutrition Information",
      fields: [
        { key: "pregnant", label: "Currently Pregnant", getValue: (data) => data.isPregnant ? "Yes" : "No" },
        { key: "breastfeeding", label: "Currently Breastfeeding", getValue: (data) => data.isBreastfeeding ? "Yes" : "No" },
        { key: "childrenUnder5", label: "Children Under 5", getValue: (data) => {
          const members = data.householdMembers || [];
          const today = new Date();
          const under5 = members.filter(m => {
            if (!m.dob) return false;
            const age = (today - new Date(m.dob)) / (365.25 * 86400000);
            return age < 5;
          });
          return under5.length > 0 ? under5.map(m => m.firstName).join(", ") : "None";
        }},
      ],
    },
    certification: "I certify that the information provided is true and correct. I understand that WIC benefits are not transferable and must be used only for authorized foods. I agree to participate in nutrition education.",
  },

  liheap: {
    formId: "LIHEAP-1",
    title: "Low Income Home Energy Assistance Application",
    agency: "California Department of Community Services and Development",
    sections: ["applicant", "address", "household", "income", "housing"],
    specific: {
      label: "LIHEAP — Energy Information",
      fields: [
        { key: "utilityProvider", label: "Utility Provider", getValue: (data) => data.utilityProvider || "—" },
        { key: "electricBill", label: "Monthly Electric", getValue: (data) => data.electricBill ? `$${data.electricBill}` : "—" },
        { key: "gasBill", label: "Monthly Gas", getValue: (data) => data.gasBill ? `$${data.gasBill}` : "—" },
        { key: "accountHolder", label: "Account Holder", getValue: (data) => data.isUtilityAccountHolder ? "Yes" : "No" },
      ],
    },
    certification: "I certify under penalty of perjury that the information provided is true and correct. I understand that assistance is subject to available funding and that I must use the assistance for its intended purpose.",
  },

  care: {
    formId: "CARE-APP",
    title: "CARE / FERA Rate Discount Application",
    agency: "California Public Utilities Commission",
    sections: ["applicant", "address", "household", "income"],
    specific: {
      label: "CARE/FERA — Utility Information",
      fields: [
        { key: "utilityProvider", label: "Utility Provider", getValue: (data) => data.utilityProvider || "—" },
        { key: "accountHolder", label: "Account Holder", getValue: (data) => data.isUtilityAccountHolder ? "Yes" : "No" },
        { key: "electricBill", label: "Monthly Electric", getValue: (data) => data.electricBill ? `$${data.electricBill}` : "—" },
      ],
    },
    certification: "I certify under penalty of perjury that my household income qualifies for the CARE/FERA program. I understand my eligibility may be verified and that I must notify my utility if my income changes.",
  },

  schoolmeals: {
    formId: "ED-NSLP",
    title: "Free & Reduced-Price School Meals Application",
    agency: "California Department of Education — Nutrition Services Division",
    sections: ["applicant", "address", "household", "income"],
    specific: {
      label: "School Meals — Student Information",
      fields: [
        { key: "schoolChildren", label: "School-Age Children", getValue: (data) => {
          const members = data.householdMembers || [];
          const today = new Date();
          const schoolAge = members.filter(m => {
            if (!m.dob) return false;
            const age = (today - new Date(m.dob)) / (365.25 * 86400000);
            return age >= 5 && age <= 18;
          });
          return schoolAge.length > 0 ? schoolAge.map(m => m.firstName).join(", ") : "None";
        }},
        { key: "enrolled", label: "Enrolled in School", getValue: (data) => {
          const members = data.householdMembers || [];
          const enrolled = members.filter(m => m.schoolEnrolled);
          return enrolled.length > 0 ? enrolled.map(m => m.firstName).join(", ") : "—";
        }},
      ],
    },
    certification: "I certify that all information provided is true and correct and that all income is reported. I understand that this information is being given for receipt of Federal funds and that officials may verify information.",
  },

  calworks: {
    formId: "CW-2200",
    title: "CalWORKs Application for Cash Aid",
    agency: "California Department of Social Services",
    sections: [...DEFAULT_SECTIONS, "housing"],
    specific: {
      label: "CalWORKs — Additional Information",
      fields: [
        { key: "childrenUnder18", label: "Children Under 18", getValue: (data) => {
          const members = data.householdMembers || [];
          const today = new Date();
          const kids = members.filter(m => {
            if (!m.dob) return false;
            const age = (today - new Date(m.dob)) / (365.25 * 86400000);
            return age < 18;
          });
          return kids.length > 0 ? kids.map(m => m.firstName).join(", ") : "None";
        }},
        { key: "assets", label: "Total Countable Assets", getValue: (data) => {
          const total = (parseFloat(data.checkingBalance) || 0) + (parseFloat(data.savingsBalance) || 0) + (parseFloat(data.otherAssets) || 0);
          return `$${total.toLocaleString()}`;
        }},
      ],
    },
    certification: "I certify under penalty of perjury that all information provided is true and correct. I understand that I must participate in welfare-to-work activities. I authorize investigation of all statements in this application.",
  },

  ctc: {
    formId: "IRS-8812",
    title: "Child Tax Credit Worksheet",
    agency: "Internal Revenue Service",
    sections: ["applicant", "household", "income"],
    specific: {
      label: "CTC — Child Information",
      fields: [
        { key: "filingStatus", label: "Filing Status", getValue: (data) => {
          const map = { head_of_household: "Head of Household", married_joint: "Married Filing Jointly", single: "Single", married_separate: "Married Filing Separately" };
          return map[data.filingStatus] || data.filingStatus || "—";
        }},
        { key: "qualifyingChildren", label: "Qualifying Children (Under 17)", getValue: (data) => {
          const members = data.householdMembers || [];
          const today = new Date();
          const kids = members.filter(m => {
            if (!m.dob) return false;
            const age = (today - new Date(m.dob)) / (365.25 * 86400000);
            return age < 17;
          });
          return kids.length > 0 ? kids.map(m => m.firstName).join(", ") : "None";
        }},
      ],
    },
    certification: "I declare under penalty of perjury that the information provided is true, correct, and complete. I understand that my eligibility will be verified against Federal tax records.",
  },

  lifeline: {
    formId: "LL-APP",
    title: "Lifeline / Affordable Connectivity Application",
    agency: "California Public Utilities Commission",
    sections: ["applicant", "address", "income"],
    specific: {
      label: "Lifeline — Service Information",
      fields: [
        { key: "phone", label: "Phone Number", getValue: (data) => data.phone || "—" },
        { key: "currentProvider", label: "Current Phone Provider", getValue: () => "—" },
        { key: "internetAccess", label: "Has Internet Access", getValue: (data) => data.internetBill ? "Yes" : "No" },
      ],
    },
    certification: "I certify under penalty of perjury that my household income qualifies for the Lifeline program. I understand only one Lifeline benefit is allowed per household.",
  },

  headstart: {
    formId: "HS-APP",
    title: "Head Start / Early Head Start / State Preschool Application",
    agency: "U.S. Department of Health & Human Services / California Department of Education",
    sections: ["applicant", "address", "household", "income"],
    specific: {
      label: "Head Start — Child Information",
      fields: [
        { key: "childrenUnder5", label: "Children Under 5", getValue: (data) => {
          const members = data.householdMembers || [];
          const today = new Date();
          const kids = members.filter(m => {
            if (!m.dob) return false;
            const age = (today - new Date(m.dob)) / (365.25 * 86400000);
            return age < 5;
          });
          return kids.length > 0 ? kids.map(m => `${m.firstName} (age ${Math.floor((today - new Date(m.dob)) / (365.25 * 86400000))})`).join(", ") : "None";
        }},
        { key: "pregnant", label: "Currently Pregnant", getValue: (data) => data.isPregnant ? "Yes" : "No" },
      ],
    },
    certification: "I certify that the information provided is true and correct. I understand that eligibility is determined by the local Head Start grantee and that priority is given to families with the greatest need.",
  },

  vita: {
    formId: "VITA-INT",
    title: "VITA / TCE Free Tax Preparation Intake",
    agency: "Internal Revenue Service — VITA/TCE Program",
    sections: ["applicant", "address", "income"],
    specific: {
      label: "VITA/TCE — Tax Information",
      fields: [
        { key: "filingStatus", label: "Filing Status", getValue: (data) => {
          const map = { head_of_household: "Head of Household", married_joint: "Married Filing Jointly", single: "Single", married_separate: "Married Filing Separately" };
          return map[data.filingStatus] || data.filingStatus || "—";
        }},
        { key: "hasFiled", label: "Filed Taxes This Year", getValue: (data) => data.hasFiledTaxes ? "Yes" : "Not yet" },
        { key: "taxHelp", label: "Needs Tax Prep Assistance", getValue: (data) => data.needsTaxHelp ? "Yes" : "No" },
      ],
    },
    certification: "I certify that the information provided is true and correct. I understand that the VITA/TCE volunteer will prepare my return based on the information I provide.",
  },
};
