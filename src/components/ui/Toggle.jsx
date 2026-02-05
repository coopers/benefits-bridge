export const Toggle = ({ label, checked, onChange, desc }) => (
  <label className="flex items-start gap-3 cursor-pointer group py-1">
    <div className={`relative mt-0.5 w-10 h-6 rounded-full transition-colors flex-shrink-0
      ${checked ? "bg-teal-600" : "bg-stone-200"}`}
      onClick={() => onChange(!checked)}
    >
      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform
        ${checked ? "translate-x-5" : "translate-x-1"}`} />
    </div>
    <div>
      <span className="text-sm font-medium text-stone-700">{label}</span>
      {desc && <p className="text-xs text-stone-400 mt-0.5">{desc}</p>}
    </div>
  </label>
);
