import { Plus, Trash2 } from "lucide-react";
import { Input, Select, Toggle, SectionTitle } from "../components/ui";
import { RELATIONSHIPS } from "../constants";
import { getHHSize } from "../utils";

export const HouseholdSection = ({ data, update }) => {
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
