import { CheckCircle2, AlertCircle, XCircle, HelpCircle } from "lucide-react";

export const StatusBadge = ({ status }) => {
  const config = {
    likely: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", label: "Likely Eligible", icon: CheckCircle2 },
    possible: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", label: "Possibly Eligible", icon: AlertCircle },
    unlikely: { bg: "bg-stone-50", text: "text-stone-500", border: "border-stone-200", label: "Likely Ineligible", icon: XCircle },
    needs_info: { bg: "bg-sky-50", text: "text-sky-600", border: "border-sky-200", label: "Needs More Info", icon: HelpCircle },
  };
  const c = config[status] || config.needs_info;
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${c.bg} ${c.text} ${c.border}`}>
      <Icon className="w-3 h-3" />
      {c.label}
    </span>
  );
};
