export const Input = ({ label, value, onChange, type = "text", placeholder, prefix, required, half, note }) => (
  <div className={`${half ? "w-full sm:w-[calc(50%-0.5rem)]" : "w-full"}`}>
    <label className="block text-sm font-medium text-stone-600 mb-1.5">
      {label} {required && <span className="text-amber-600">*</span>}
    </label>
    <div className="relative">
      {prefix && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">{prefix}</span>
      )}
      <input
        type={type}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800
          placeholder:text-stone-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none
          transition-all ${prefix ? "pl-7" : ""}`}
      />
    </div>
    {note && <p className="text-xs text-stone-400 mt-1">{note}</p>}
  </div>
);
