import { Input, SectionTitle } from "../components/ui";
import { sumIncome, fmtCurrency, pctFPL, getHHSize } from "../utils";

export const IncomeSection = ({ data, update }) => (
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
