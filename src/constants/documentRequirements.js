// Document types with shared IDs for deduplication across programs
export const DOCUMENT_TYPES = {
  identity: {
    id: "identity",
    name: "Photo ID",
    description: "Valid government-issued photo identification",
    examples: "Driver's license, state ID, passport, or consular ID (Matrícula Consular)",
  },
  ssn: {
    id: "ssn",
    name: "Social Security Card",
    description: "Social Security card or documentation of SSN/ITIN",
    examples: "Social Security card, SSA-1099, or ITIN letter",
  },
  income_proof: {
    id: "income_proof",
    name: "Proof of Income",
    description: "Documentation of all household income for the past 30 days",
    examples: "Pay stubs (last 30 days), employer letter, self-employment records",
  },
  residence: {
    id: "residence",
    name: "Proof of Residence",
    description: "Document showing your current California address",
    examples: "Utility bill, lease agreement, bank statement with address",
  },
  citizenship: {
    id: "citizenship",
    name: "Citizenship / Immigration Status",
    description: "Documentation of U.S. citizenship or qualified immigration status",
    examples: "Birth certificate, U.S. passport, green card, immigration documents",
  },
  birth_cert_children: {
    id: "birth_cert_children",
    name: "Children's Birth Certificates",
    description: "Birth certificates for all children in the household",
    examples: "Certified birth certificate or hospital birth record",
  },
  tax_returns: {
    id: "tax_returns",
    name: "Tax Returns",
    description: "Most recent federal and state tax returns",
    examples: "Form 1040, W-2s, 1099s from last tax year",
  },
  bank_statements: {
    id: "bank_statements",
    name: "Bank Statements",
    description: "Recent bank statements for all accounts",
    examples: "Last 2 months of checking and savings statements",
  },
  utility_bill: {
    id: "utility_bill",
    name: "Utility Bill",
    description: "Recent utility bill in your name",
    examples: "Electric, gas, or water bill from the last 60 days",
  },
  school_enrollment: {
    id: "school_enrollment",
    name: "School Enrollment Verification",
    description: "Proof that children are enrolled in school",
    examples: "School enrollment letter, report card, or school ID",
  },
  pregnancy_verification: {
    id: "pregnancy_verification",
    name: "Pregnancy Verification",
    description: "Medical documentation of pregnancy",
    examples: "Doctor's note or medical record confirming pregnancy and due date",
  },
  housing_costs: {
    id: "housing_costs",
    name: "Housing Cost Documentation",
    description: "Documentation of rent or mortgage payments",
    examples: "Lease agreement, mortgage statement, or rent receipts",
  },
  immunization: {
    id: "immunization",
    name: "Immunization Records",
    description: "Children's immunization/vaccination records",
    examples: "California Immunization Record (yellow card) or doctor's records",
  },
};

// Per-program document requirements
export const PROGRAM_DOCUMENTS = {
  calfresh: {
    required: ["identity", "ssn", "income_proof", "residence", "citizenship"],
    conditional: [
      { doc: "birth_cert_children", condition: "If applying for children" },
      { doc: "housing_costs", condition: "To claim shelter deduction" },
      { doc: "utility_bill", condition: "To claim utility deduction" },
      { doc: "bank_statements", condition: "If assets over $2,750" },
    ],
  },
  medical: {
    required: ["identity", "ssn", "income_proof", "residence", "citizenship"],
    conditional: [
      { doc: "birth_cert_children", condition: "For children's coverage" },
      { doc: "pregnancy_verification", condition: "If pregnant" },
      { doc: "tax_returns", condition: "For MAGI-based eligibility" },
    ],
  },
  eitc: {
    required: ["ssn", "income_proof", "tax_returns"],
    conditional: [
      { doc: "birth_cert_children", condition: "For qualifying children" },
      { doc: "school_enrollment", condition: "For children 19-24 who are students" },
    ],
  },
  wic: {
    required: ["identity", "income_proof", "residence"],
    conditional: [
      { doc: "birth_cert_children", condition: "For children under 5" },
      { doc: "pregnancy_verification", condition: "If pregnant" },
      { doc: "immunization", condition: "For children" },
    ],
  },
  liheap: {
    required: ["identity", "ssn", "income_proof", "residence", "utility_bill"],
    conditional: [],
  },
  care: {
    required: ["identity", "income_proof", "utility_bill"],
    conditional: [
      { doc: "ssn", condition: "May be required for verification" },
    ],
  },
  schoolmeals: {
    required: ["income_proof", "school_enrollment"],
    conditional: [
      { doc: "ssn", condition: "For at least one household adult" },
    ],
  },
  calworks: {
    required: ["identity", "ssn", "income_proof", "residence", "citizenship", "birth_cert_children", "bank_statements"],
    conditional: [
      { doc: "housing_costs", condition: "To verify shelter costs" },
      { doc: "pregnancy_verification", condition: "If pregnant" },
    ],
  },
  ctc: {
    required: ["ssn", "income_proof", "tax_returns", "birth_cert_children"],
    conditional: [],
  },
  lifeline: {
    required: ["identity", "income_proof"],
    conditional: [
      { doc: "utility_bill", condition: "If applying for home phone/internet" },
    ],
  },
  headstart: {
    required: ["identity", "income_proof", "birth_cert_children", "immunization"],
    conditional: [
      { doc: "residence", condition: "For local program placement" },
    ],
  },
  vita: {
    required: ["identity", "ssn", "income_proof", "tax_returns"],
    conditional: [],
  },
};

// Helper: get deduplicated documents for a set of eligible programs
export function getRequiredDocuments(eligibleProgramIds) {
  const docMap = {};

  eligibleProgramIds.forEach((programId) => {
    const programDocs = PROGRAM_DOCUMENTS[programId];
    if (!programDocs) return;

    programDocs.required.forEach((docId) => {
      if (!docMap[docId]) {
        docMap[docId] = { ...DOCUMENT_TYPES[docId], programs: [], isRequired: true };
      }
      const programName = programId;
      if (!docMap[docId].programs.includes(programName)) {
        docMap[docId].programs.push(programName);
      }
    });

    programDocs.conditional.forEach(({ doc: docId, condition }) => {
      if (!docMap[docId]) {
        docMap[docId] = { ...DOCUMENT_TYPES[docId], programs: [], isRequired: false, conditions: [] };
      }
      const programName = programId;
      if (!docMap[docId].programs.includes(programName)) {
        docMap[docId].programs.push(programName);
      }
      if (docMap[docId].conditions && !docMap[docId].conditions.includes(condition)) {
        docMap[docId].conditions.push(condition);
      }
    });
  });

  // Sort: required first, then by number of programs needing it
  return Object.values(docMap).sort((a, b) => {
    if (a.isRequired !== b.isRequired) return a.isRequired ? -1 : 1;
    return b.programs.length - a.programs.length;
  });
}
