import { Input, Select, Toggle, SectionTitle } from "../components/ui";

export const HousingSection = ({ data, update }) => (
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
