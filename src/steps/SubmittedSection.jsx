import { CheckCircle2, Clock, Phone, Globe, MapPin, ArrowRight, RotateCcw, AlertCircle } from "lucide-react";
import { SectionTitle } from "../components/ui";
import { PROGRAMS } from "../constants";
import { PROGRAM_ROADMAPS } from "../constants/programRoadmaps";

export const SubmittedSection = ({ data, results, submissions = {}, onRestart }) => {
  const eligibleIds = Object.entries(results)
    .filter(([, r]) => r.status === "likely" || r.status === "possible")
    .map(([id]) => id);

  // CalFresh first for the demo
  const sortedIds = [...eligibleIds].sort((a, b) => {
    if (a === "calfresh") return -1;
    if (b === "calfresh") return 1;
    return 0;
  });

  return (
    <div>
      {/* Success banner */}
      <div className="bg-gradient-to-br from-teal-600 to-teal-800 rounded-2xl p-6 text-white mb-6 text-center">
        <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
          <CheckCircle2 className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-xl font-bold mb-1" style={{ fontFamily: "'Instrument Serif', serif" }}>
          Applications Submitted
        </h2>
        <p className="text-teal-200 text-sm">
          {data.firstName}'s applications for {eligibleIds.length} program{eligibleIds.length !== 1 ? "s" : ""} have been submitted
        </p>
        {Object.keys(submissions).length > 0 ? (
          <div className="mt-3 space-y-1">
            {sortedIds.filter(id => submissions[id]).map(id => {
              const p = PROGRAMS.find(pr => pr.id === id);
              return (
                <p key={id} className="text-teal-200 text-xs">
                  {p?.name}: <span className="font-mono text-teal-100">#{submissions[id].confirmationId}</span>
                </p>
              );
            })}
          </div>
        ) : (
          <p className="text-teal-300 text-xs mt-2">
            Confirmation #{Math.random().toString(36).substring(2, 10).toUpperCase()} • {new Date().toLocaleDateString()}
          </p>
        )}
      </div>

      <SectionTitle sub="Here's what to expect for each program you applied to">Next Steps</SectionTitle>

      {/* Program timelines */}
      <div className="space-y-4">
        {sortedIds.map((programId) => {
          const program = PROGRAMS.find((p) => p.id === programId);
          const roadmap = PROGRAM_ROADMAPS[programId];
          if (!program || !roadmap) return null;

          return (
            <details key={programId} className="group border border-stone-200 rounded-xl overflow-hidden" open={programId === "calfresh"}>
              <summary className="flex items-center gap-3 p-4 cursor-pointer hover:bg-stone-50 transition-colors list-none [&::-webkit-details-marker]:hidden">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: program.color + "15" }}>
                  <program.icon className="w-5 h-5" style={{ color: program.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-semibold text-stone-800">{program.name}</span>
                  <p className="text-xs text-stone-400 mt-0.5">{roadmap.timeline.length} steps to benefits</p>
                </div>
                <ArrowRight className="w-4 h-4 text-stone-300 group-open:rotate-90 transition-transform flex-shrink-0" />
              </summary>

              <div className="px-4 pb-4 border-t border-stone-100 pt-4">
                {/* Timeline */}
                <div className="relative pl-6 space-y-4 mb-4">
                  {roadmap.timeline.map((item, i) => (
                    <div key={i} className="relative">
                      {/* Timeline line */}
                      {i < roadmap.timeline.length - 1 && (
                        <div className="absolute left-[-18px] top-6 w-0.5 h-full bg-stone-200" />
                      )}
                      {/* Timeline dot */}
                      <div className={`absolute left-[-22px] top-1.5 w-3 h-3 rounded-full border-2 ${
                        i === 0 ? "bg-teal-500 border-teal-500" : "bg-white border-stone-300"
                      }`} />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-stone-800">{item.step}</span>
                          <span className="text-[10px] font-medium text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded">
                            {item.duration}
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Expedited note for CalFresh */}
                {programId === "calfresh" && roadmap.expeditedNote && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-amber-800">Expedited Processing</p>
                      <p className="text-xs text-amber-700 mt-0.5">{roadmap.expeditedNote}</p>
                    </div>
                  </div>
                )}

                {/* Contacts */}
                <div className="bg-stone-50 rounded-xl p-3 mb-3">
                  <h5 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Key Contacts</h5>
                  <div className="space-y-2">
                    {roadmap.contacts.map((contact, i) => (
                      <div key={i} className="flex items-center gap-2">
                        {contact.url ? (
                          <Globe className="w-3.5 h-3.5 text-stone-400 flex-shrink-0" />
                        ) : (
                          <Phone className="w-3.5 h-3.5 text-stone-400 flex-shrink-0" />
                        )}
                        <span className="text-xs text-stone-500">{contact.label}:</span>
                        {contact.url ? (
                          <a href={contact.url} target="_blank" rel="noopener noreferrer"
                            className="text-xs text-teal-600 font-medium hover:underline">
                            {contact.value}
                          </a>
                        ) : (
                          <span className="text-xs text-stone-700 font-medium">{contact.value}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tips */}
                {roadmap.tips?.length > 0 && (
                  <div>
                    <h5 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Tips</h5>
                    <ul className="space-y-1">
                      {roadmap.tips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-stone-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-500 flex-shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </details>
          );
        })}
      </div>

      {/* DPSS contact for LA County */}
      <div className="mt-6 border border-stone-200 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-stone-800 mb-3">LA County DPSS Office</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-stone-400" />
            <span className="text-sm text-stone-600">(866) 613-3777</span>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-stone-400" />
            <a href="https://www.yourbenefitsnow.com" target="_blank" rel="noopener noreferrer"
              className="text-sm text-teal-600 hover:underline">YourBenefitsNow.com</a>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-stone-400 flex-shrink-0 mt-0.5" />
            <span className="text-sm text-stone-600">Hours: Mon-Fri 7am-5pm • Walk-in or by appointment</span>
          </div>
        </div>
      </div>

      {/* Start new intake */}
      <div className="mt-6">
        <button onClick={onRestart}
          className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold
            border-2 border-stone-200 text-stone-700 hover:bg-stone-50 transition-all">
          <RotateCcw className="w-4 h-4" /> Start New Intake
        </button>
      </div>
    </div>
  );
};
