import { Toggle, Checkbox, SectionTitle } from "../components/ui";

export const AdditionalSection = ({ data, update }) => (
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
