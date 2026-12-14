import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Radio, Send } from 'lucide-react';
import { CASE_CONFIG } from '../../data/caseData';
import { sound } from '../../utils/sound';

export const DispatchApp: React.FC = () => {
  const [suspect, setSuspect] = useState(CASE_CONFIG.suspectOptions[0]);
  const [location, setLocation] = useState(CASE_CONFIG.locationOptions[0]);
  const [evidence, setEvidence] = useState(CASE_CONFIG.evidenceOptions[0]);
  const [status, setStatus] = useState<'idle' | 'solved' | 'wrong'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok =
      suspect === CASE_CONFIG.solution.suspect &&
      location === CASE_CONFIG.solution.location &&
      evidence === CASE_CONFIG.solution.evidenceFile;

    if (ok) {
      sound.playUnlock();
      setStatus('solved');
    } else {
      sound.playError();
      setStatus('wrong');
    }
  };

  if (status === 'solved') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-emerald-950/60 to-slate-950">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-bold text-white">DISPATCH CONFIRMED — CASE SOLVED</h2>
        <p className="text-sm text-slate-300 max-w-md mt-2 leading-relaxed">
          Harbor PD units arrived at <strong>{location}</strong> and located{' '}
          <strong>{CASE_CONFIG.ownerName}</strong> safely. Suspect{' '}
          <strong>{suspect}</strong> has been detained based on{' '}
          <code className="text-emerald-300">{evidence}</code>.
        </p>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setStatus('idle');
          }}
          className="mt-6 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-slate-200 cursor-pointer"
        >
          Return to Dispatch Form
        </button>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 bg-slate-950/60 text-slate-200">
      <div className="max-w-lg mx-auto space-y-5">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center">
            <Radio className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Emergency Case Dispatch</h2>
            <p className="text-xs text-slate-400">
              Submit verified findings to locate {CASE_CONFIG.ownerName}
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-300 bg-white/5 border border-white/10 rounded-lg p-3 leading-relaxed">
          {CASE_CONFIG.caseBrief}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              1. Primary Suspect
            </label>
            <select
              value={suspect}
              onChange={(e) => setSuspect(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
            >
              {CASE_CONFIG.suspectOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              2. Exact Last Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
            >
              {CASE_CONFIG.locationOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              3. Key Evidence File
            </label>
            <select
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
            >
              {CASE_CONFIG.evidenceOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {status === 'wrong' && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Dispatch rejected: One or more details do not match verified evidence.</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Transmit Emergency Dispatch
          </button>
        </form>
      </div>
    </div>
  );
};
