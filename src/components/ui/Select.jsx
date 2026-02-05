export const Select = ({ label, value, onChange, options, required, half, placeholder }) => (
  <div className={`${half ? "w-full sm:w-[calc(50%-0.5rem)]" : "w-full"}`}>
    <label className="block text-sm font-medium text-stone-600 mb-1.5">
      {label} {required && <span className="text-amber-600">*</span>}
    </label>
    <select
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800
        focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition-all appearance-none
        bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2378716c%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_8px_center] bg-no-repeat"
    >
      <option value="">{placeholder || "Select..."}</option>
      {options.map((o) => (
        <option key={typeof o === "string" ? o : o.value} value={typeof o === "string" ? o : o.value}>
          {typeof o === "string" ? o : o.label}
        </option>
      ))}
    </select>
  </div>
);
