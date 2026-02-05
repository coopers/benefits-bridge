import { Input, Select, SectionTitle } from "../components/ui";
import { SOCAL_COUNTIES } from "../constants";

export const PersonalSection = ({ data, update }) => (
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
