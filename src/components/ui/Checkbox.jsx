import { Check } from "lucide-react";

export const Checkbox = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-2.5 cursor-pointer py-0.5">
    <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 transition-colors border
      ${checked ? "bg-teal-600 border-teal-600" : "bg-white border-stone-300"}`}
      onClick={() => onChange(!checked)}
    >
      {checked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
    </div>
    <span className="text-sm text-stone-700">{label}</span>
  </label>
);
