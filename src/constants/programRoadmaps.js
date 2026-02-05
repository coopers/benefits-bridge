export const PROGRAM_ROADMAPS = {
  calfresh: {
    name: "CalFresh (SNAP)",
    formName: "CF-285",
    timeline: [
      { step: "Application Submitted", detail: "Online, in-person, or by mail/fax", duration: "Day 1" },
      { step: "Phone Interview", detail: "A county worker will call you within 7-10 days. Answer calls from unknown numbers.", duration: "Days 7-10" },
      { step: "Document Verification", detail: "Submit any requested documents within 10 days of your interview.", duration: "Days 10-20" },
      { step: "Eligibility Decision", detail: "County must process within 30 days. Expedited processing in 3 days if income is very low.", duration: "Within 30 days" },
      { step: "EBT Card Issued", detail: "Benefits loaded onto your Golden State Advantage EBT card.", duration: "1-3 days after approval" },
    ],
    contacts: [
      { label: "Apply Online", value: "GetCalFresh.org", url: "https://www.getcalfresh.org" },
      { label: "LA County DPSS", value: "(866) 613-3777" },
      { label: "Check Benefits", value: "YourBenefitsNow.com", url: "https://www.yourbenefitsnow.com" },
      { label: "EBT Card Help", value: "(877) 328-9677" },
    ],
    tips: [
      "Answer all calls — your interview call may come from an unknown number",
      "If income is below $150/mo or rent exceeds income, ask about expedited (3-day) processing",
      "CalFresh can be used at farmers markets — many double your money with Market Match",
      "Recertify before your deadline to avoid gaps in benefits",
      "You can designate an authorized representative to apply on your behalf",
    ],
    expeditedNote: "If your monthly gross income is under $150 and liquid assets are under $100, OR your combined monthly income and liquid assets are less than your monthly rent/mortgage + utilities, you may qualify for expedited processing (benefits within 3 calendar days).",
  },
  medical: {
    name: "Medi-Cal",
    formName: "SAWS 2 Plus",
    timeline: [
      { step: "Application Submitted", detail: "Online through Covered California, by phone, or in-person", duration: "Day 1" },
      { step: "Identity & Income Verification", detail: "County verifies your information electronically when possible", duration: "Days 1-15" },
      { step: "Eligibility Determination", detail: "Decision made within 45 days (90 days for disability-based)", duration: "Within 45 days" },
      { step: "Benefits ID Card", detail: "Medi-Cal BIC arrives by mail. Coverage may be retroactive.", duration: "7-10 days after approval" },
    ],
    contacts: [
      { label: "Apply Online", value: "CoveredCA.com", url: "https://www.coveredca.com" },
      { label: "Medi-Cal Help", value: "(800) 541-5555" },
      { label: "LA County DPSS", value: "(866) 613-3777" },
    ],
    tips: [
      "Medi-Cal coverage can be retroactive up to 3 months before your application date",
      "Undocumented adults may now qualify for full-scope Medi-Cal in California",
      "Keep your Medi-Cal active by responding to annual renewal notices",
    ],
  },
  eitc: {
    name: "CalEITC + Federal EITC",
    formName: "IRS Form 1040 + FTB Form 3514",
    timeline: [
      { step: "File Tax Return", detail: "File federal Form 1040 + California FTB Form 3514", duration: "By April 15" },
      { step: "IRS Processing", detail: "E-filed returns typically processed in 21 days", duration: "2-3 weeks" },
      { step: "Refund Issued", detail: "Direct deposit or check mailed", duration: "After Feb 15 (PATH Act)" },
    ],
    contacts: [
      { label: "Free Tax Filing", value: "MyFreeTaxes.com", url: "https://www.myfreetaxes.com" },
      { label: "Find VITA Site", value: "IRS.gov/VITA", url: "https://irs.treasury.gov/freetaxprep/" },
      { label: "CalEITC Info", value: "CalEITC4Me.org", url: "https://www.caleitc4me.org" },
    ],
    tips: [
      "You must file a tax return to claim EITC, even if you don't owe taxes",
      "ITIN holders can claim CalEITC (California credit) — SSN required for federal EITC",
      "Use free tax preparation (VITA) to make sure you claim all credits",
    ],
  },
  wic: {
    name: "WIC",
    formName: "WIC Application",
    timeline: [
      { step: "Contact Local WIC Office", detail: "Call or visit your local WIC office to schedule an appointment", duration: "Day 1" },
      { step: "Certification Appointment", detail: "In-person visit: nutrition assessment, income verification, identity check", duration: "Day of appointment" },
      { step: "Benefits Activated", detail: "WIC card loaded with food benefits after certification", duration: "Same day" },
    ],
    contacts: [
      { label: "Find WIC Office", value: "(888) 942-2229" },
      { label: "WIC Info", value: "WIC.ca.gov", url: "https://www.wic.ca.gov" },
    ],
    tips: [
      "WIC benefits are separate from CalFresh — you can receive both",
      "Fathers, grandparents, and foster parents can apply on behalf of children",
      "WIC provides nutrition education and breastfeeding support in addition to food",
    ],
  },
  liheap: {
    name: "LIHEAP",
    formName: "LIHEAP Application",
    timeline: [
      { step: "Apply Through Local Agency", detail: "Contact your local community action agency", duration: "Day 1" },
      { step: "Income Verification", detail: "Provide proof of income and utility bills", duration: "Days 1-14" },
      { step: "Benefit Issued", detail: "One-time payment applied directly to your utility bill", duration: "2-4 weeks" },
    ],
    contacts: [
      { label: "CA LIHEAP", value: "CSD.ca.gov", url: "https://www.csd.ca.gov/Pages/LIHEAP.aspx" },
      { label: "LIHEAP Info", value: "(866) 675-6623" },
    ],
    tips: [
      "LIHEAP is a one-time benefit — apply each program year when funding is available",
      "Priority given to elderly, disabled, and families with young children",
    ],
  },
  care: {
    name: "CARE / FERA",
    formName: "CARE/FERA Application",
    timeline: [
      { step: "Apply Through Utility", detail: "Contact your utility company or apply online", duration: "Day 1" },
      { step: "Income Verification", detail: "Self-certification or documentation", duration: "Days 1-7" },
      { step: "Discount Applied", detail: "Discount appears on next billing cycle", duration: "1-2 billing cycles" },
    ],
    contacts: [
      { label: "SCE CARE", value: "(800) 447-6620" },
      { label: "SoCalGas", value: "(800) 427-2200" },
      { label: "SDG&E", value: "(800) 411-7343" },
      { label: "LADWP", value: "(800) 342-5397" },
    ],
    tips: [
      "CARE provides ~30% electric and ~20% gas bill discounts",
      "FERA provides ~18% electric discount for households of 3+ members",
      "You'll need to recertify every 2 years",
    ],
  },
  schoolmeals: {
    name: "Free/Reduced School Meals",
    formName: "School Meal Application",
    timeline: [
      { step: "Submit Application", detail: "Through your child's school or district", duration: "Day 1" },
      { step: "Eligibility Review", detail: "School reviews within 10 operating days", duration: "Up to 10 school days" },
      { step: "Benefits Begin", detail: "Meals available starting the next school day after approval", duration: "Next school day" },
    ],
    contacts: [
      { label: "School Nutrition", value: "Contact your school's front office" },
    ],
    tips: [
      "CalFresh and CalWORKs recipients are automatically eligible — no separate application needed",
      "One application covers all children in the household at the same school",
      "Applications are confidential and won't affect your child's experience at school",
    ],
  },
  calworks: {
    name: "CalWORKs (TANF)",
    formName: "SAWS 2 Plus",
    timeline: [
      { step: "Application Submitted", detail: "Online, in-person, by mail, or fax", duration: "Day 1" },
      { step: "Eligibility Interview", detail: "In-person or phone interview with county worker", duration: "Days 7-14" },
      { step: "Welfare-to-Work Orientation", detail: "Required orientation about work requirements", duration: "Within 30 days" },
      { step: "Eligibility Decision", detail: "County processes within 30 days (45 for disability)", duration: "Within 30 days" },
      { step: "Benefits Issued", detail: "Cash aid deposited on EBT card", duration: "Upon approval" },
    ],
    contacts: [
      { label: "LA County DPSS", value: "(866) 613-3777" },
      { label: "Apply Online", value: "YourBenefitsNow.com", url: "https://www.yourbenefitsnow.com" },
    ],
    tips: [
      "CalWORKs includes cash aid, employment services, and child care assistance",
      "Immediate need: If you have less than $100 in cash and resources, ask about immediate need payments",
      "CalWORKs recipients are automatically eligible for CalFresh",
    ],
  },
  ctc: {
    name: "Child Tax Credit",
    formName: "IRS Form 1040 Schedule 8812",
    timeline: [
      { step: "File Tax Return", detail: "Claim CTC on your federal tax return", duration: "By April 15" },
      { step: "IRS Processing", detail: "E-filed returns processed in about 21 days", duration: "2-3 weeks" },
      { step: "Refund Issued", detail: "Direct deposit or mailed check", duration: "After processing" },
    ],
    contacts: [
      { label: "IRS Help", value: "(800) 829-1040" },
      { label: "Free Filing", value: "IRS.gov/FreeFile", url: "https://www.irs.gov/filing/free-file-do-your-federal-taxes-for-free" },
    ],
    tips: [
      "Each qualifying child can provide up to $2,000 in tax credits",
      "Up to $1,700 per child is refundable even if you don't owe taxes",
      "Children must have a valid SSN to qualify",
    ],
  },
  lifeline: {
    name: "Lifeline",
    formName: "Lifeline Application",
    timeline: [
      { step: "Choose Provider", detail: "Select a Lifeline phone or internet provider", duration: "Day 1" },
      { step: "Apply", detail: "Through provider or National Verifier (checklifeline.org)", duration: "Day 1" },
      { step: "Verification", detail: "Automatic check of program participation or income", duration: "1-3 days" },
      { step: "Service Activated", detail: "Discounted service begins", duration: "Within 1 week" },
    ],
    contacts: [
      { label: "Lifeline Support", value: "(800) 234-9473" },
      { label: "Apply/Check", value: "CheckLifeline.org", url: "https://www.checklifeline.org" },
    ],
    tips: [
      "Only one Lifeline discount per household",
      "Can be applied to either phone or internet service, not both",
      "CalFresh, Medi-Cal, CalWORKs, and SSI recipients automatically qualify",
    ],
  },
  headstart: {
    name: "Head Start / State Preschool",
    formName: "Head Start Application",
    timeline: [
      { step: "Find Local Program", detail: "Locate Head Start or State Preschool near you", duration: "Day 1" },
      { step: "Submit Application", detail: "Apply during enrollment period (varies by center)", duration: "During enrollment" },
      { step: "Eligibility Review", detail: "Income verification and family assessment", duration: "2-4 weeks" },
      { step: "Placement", detail: "Child placed in available slot (waitlists are common)", duration: "Varies" },
    ],
    contacts: [
      { label: "Find Head Start", value: "ECLKC.ohs.acf.hhs.gov", url: "https://eclkc.ohs.acf.hhs.gov/center-locator" },
      { label: "Head Start Info", value: "(866) 763-6481" },
    ],
    tips: [
      "Head Start is free for eligible families — serves children 3-5",
      "Early Head Start serves pregnant women and children birth to 3",
      "Foster children and children experiencing homelessness get priority",
      "Apply early — programs often have waiting lists",
    ],
  },
  vita: {
    name: "Free Tax Prep (VITA/TCE)",
    formName: "N/A — Free service",
    timeline: [
      { step: "Find VITA/TCE Site", detail: "Locate a free tax prep site near you", duration: "January-April" },
      { step: "Schedule Appointment", detail: "Call ahead or walk in during operating hours", duration: "Day 1" },
      { step: "Tax Return Filed", detail: "IRS-certified volunteer prepares and files your return", duration: "1-2 hour visit" },
    ],
    contacts: [
      { label: "Find VITA Site", value: "IRS.gov/VITA", url: "https://irs.treasury.gov/freetaxprep/" },
      { label: "IRS Info", value: "(800) 906-9887" },
    ],
    tips: [
      "VITA: Free for income under $67,000. TCE: Free for age 60+",
      "Bring photo ID, Social Security cards, income documents, and prior year return",
      "Volunteers can help you claim EITC and other credits you may not know about",
    ],
  },
};
