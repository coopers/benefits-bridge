import { PROGRAMS } from "../constants";

export const EligibilitySidebar = ({ results }) => (
  <div className="space-y-1.5">
    <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Live Screening</h4>
    {PROGRAMS.map((p) => {
      const r = results[p.id];
      const status = r?.status || "needs_info";
      const colors = {
        likely: "bg-emerald-500",
        possible: "bg-amber-400",
        unlikely: "bg-stone-300",
        needs_info: "bg-sky-300",
      };
      return (
        <div key={p.id} className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${colors[status]}`} />
          <span className="text-xs text-stone-600 truncate">{p.name.split("(")[0].trim()}</span>
        </div>
      );
    })}
    <div className="mt-3 pt-3 border-t border-stone-100 space-y-1">
      <div className="flex items-center gap-2 text-xs text-stone-400">
        <div className="w-2 h-2 rounded-full bg-emerald-500" /> Likely
      </div>
      <div className="flex items-center gap-2 text-xs text-stone-400">
        <div className="w-2 h-2 rounded-full bg-amber-400" /> Possible
      </div>
      <div className="flex items-center gap-2 text-xs text-stone-400">
        <div className="w-2 h-2 rounded-full bg-sky-300" /> Needs Info
      </div>
      <div className="flex items-center gap-2 text-xs text-stone-400">
        <div className="w-2 h-2 rounded-full bg-stone-300" /> Unlikely
      </div>
    </div>
  </div>
);
