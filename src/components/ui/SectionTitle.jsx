export const SectionTitle = ({ children, sub }) => (
  <div className="mb-5">
    <h3 className="text-lg font-semibold text-stone-800" style={{ fontFamily: "'Instrument Serif', serif" }}>
      {children}
    </h3>
    {sub && <p className="text-sm text-stone-400 mt-1">{sub}</p>}
  </div>
);
