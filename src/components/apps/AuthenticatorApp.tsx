import React, { useEffect, useState } from 'react';
import { Check, Copy, Lock, ShieldCheck } from 'lucide-react';
import { sound } from '../../utils/sound';
import { getPulseFeedTotp } from '../../utils/totp';
import { fnv1aHex } from '../../utils/hash';

const AUTH_PASS_HASH = 'c56cba3d';

export const AuthenticatorApp: React.FC = () => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [totp, setTotp] = useState(() => getPulseFeedTotp());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTotp(getPulseFeedTotp());
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (fnv1aHex(pinInput.trim()) === AUTH_PASS_HASH) {
      sound.playUnlock();
      setPinError(false);
      setUnlocked(true);
    } else {
      sound.playClick();
      setPinError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-[#11151c] text-slate-200 p-6 select-none">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-xs rounded-xl bg-[#191f2a] border border-white/15 p-6 shadow-2xl space-y-4 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Authenticator</h2>
            <p className="text-xs text-slate-400 mt-1">
              Enter 6-digit passkey to view codes
            </p>
          </div>
          <input
            type="password"
            value={pinInput}
            onChange={(e) => {
              setPinInput(e.target.value);
              if (pinError) setPinError(false);
            }}
            placeholder="••••••"
            autoFocus
            className="w-full px-3.5 py-2 rounded-lg bg-[#0d1117] border border-white/15 text-center font-mono text-base tracking-[0.28em] text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
          />
          {pinError && <div className="text-xs text-rose-400">Incorrect passkey</div>}
          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Unlock
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#11151c] text-slate-200 p-5 select-none">
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-semibold text-white">2FA Accounts</span>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          Refreshes in {totp.secondsLeft}s
        </span>
      </div>

      <div className="space-y-3">
        <div className="rounded-xl bg-[#191f2a] border border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-sky-400">PulseFeed</div>
              <div className="font-mono text-2xl font-bold tracking-[0.18em] text-white pt-0.5">
                {totp.formatted}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                navigator.clipboard?.writeText(totp.code).catch(() => {});
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              }}
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-slate-200 flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${(totp.secondsLeft / 30) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
