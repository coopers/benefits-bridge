import {
  Utensils, Heart, DollarSign, Baby, Zap, Shield, Smartphone, BookOpen, Calculator
} from "lucide-react";

export const FPL_2024 = {
  base: 15060, increment: 5380,
  get: (size) => 15060 + (Math.max(1, size) - 1) * 5380,
};

export const CA_SMI_60 = {
  1: 30798, 2: 40266, 3: 49734, 4: 59202, 5: 68670, 6: 78138,
  get: (size) => size <= 6 ? CA_SMI_60[size] : CA_SMI_60[6] + (size - 6) * 9468,
};

export const SOCAL_COUNTIES = [
  "Imperial", "Kern", "Los Angeles", "Orange", "Riverside",
  "San Bernardino", "San Diego", "San Luis Obispo", "Santa Barbara", "Ventura"
];

export const PROGRAMS = [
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

export const EITC_LIMITS_2024 = {
  0: { single: 18591, married: 25511 },
  1: { single: 49084, married: 56004 },
  2: { single: 55768, married: 62688 },
  3: { single: 59899, married: 66819 },
};

export const RELATIONSHIPS = [
  "Spouse", "Child", "Stepchild", "Grandchild", "Parent", "Grandparent",
  "Sibling", "Aunt/Uncle", "Niece/Nephew", "Cousin", "Foster Child",
  "Unrelated Adult", "Unrelated Child", "Other"
];

export const INITIAL_DATA = {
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
