import { useState } from "react";
import { PenTool } from "lucide-react";

export const SignaturePad = ({ name, onSign }) => {
  const [signed, setSigned] = useState(false);
  const [animating, setAnimating] = useState(false);

  const startSigning = () => {
    if (signed) return;
    setAnimating(true);
    setTimeout(() => {
      setAnimating(false);
      setSigned(true);
      onSign?.();
    }, 2000);
  };

  return (
    <div
      className={`border-2 rounded-xl p-4 transition-all cursor-pointer ${
        signed ? "border-teal-300 bg-teal-50/50" : "border-dashed border-stone-300 hover:border-teal-400"
      }`}
      onClick={startSigning}
    >
      <div className="flex items-center gap-2 mb-2">
        <PenTool className={`w-4 h-4 ${signed ? "text-teal-600" : "text-stone-400"}`} />
        <span className={`text-xs font-medium ${signed ? "text-teal-700" : "text-stone-500"}`}>
          {signed ? "Signed" : animating ? "Signing..." : "Tap to sign"}
        </span>
      </div>
      <div className="h-16 flex items-center justify-center">
        {signed || animating ? (
          <svg viewBox="0 0 300 60" className="w-full h-full max-w-[280px]">
            <path
              d="M 20 40 C 40 10, 60 10, 80 35 C 100 60, 110 20, 130 30 C 150 40, 160 15, 180 25 C 200 35, 210 20, 230 30 C 250 40, 260 25, 280 30"
              fill="none"
              stroke="#0d9488"
              strokeWidth="2.5"
              strokeLinecap="round"
              className={animating ? "animate-draw-signature" : ""}
              style={animating ? {} : { strokeDasharray: "none" }}
            />
            {signed && (
              <text x="150" y="55" textAnchor="middle" className="text-[10px] fill-stone-400">
                {name}
              </text>
            )}
          </svg>
        ) : (
          <p className="text-sm text-stone-300 italic">Sign here</p>
        )}
      </div>
    </div>
  );
};
