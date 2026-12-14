import React, { useRef, useState } from 'react';
import { CASE_CONFIG, INITIAL_FILES } from '../../data/caseData';
import { sound } from '../../utils/sound';

interface LogLine {
  id: string;
  type: 'cmd' | 'out' | 'err';
  text: string;
}

export const TerminalApp: React.FC = () => {
  const [lines, setLines] = useState<LogLine[]>([
    {
      id: 'init-1',
      type: 'out',
      text: 'Windows PowerShell\nCopyright (C) Microsoft Corporation. All rights reserved.',
    },
    {
      id: 'init-2',
      type: 'out',
      text: 'Type "help" to list available commands.',
    },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const pushLines = (newLines: Omit<LogLine, 'id'>[]) => {
    setLines((prev) => [
      ...prev,
      ...newLines.map((l, idx) => ({ ...l, id: `${Date.now()}-${idx}` })),
    ]);
    window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 20);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    const out: Omit<LogLine, 'id'>[] = [{ type: 'cmd', text: `PS C:\\Users\\Maya> ${trimmed}` }];

    switch (cmd) {
      case 'help':
        out.push({
          type: 'out',
          text: [
            'Available commands:',
            '  help             Show this help',
            '  ls               List files (including hidden)',
            '  cat <filename>   Read a text file',
            '  decode <base64>  Decode a Base64 string',
            '  netstat          Show recent network connections',
            '  whoami           Current device owner info',
            '  clear            Clear terminal output',
          ].join('\n'),
        });
        break;
      case 'ls': {
        const list = INITIAL_FILES.filter((f) => f.type !== 'folder')
          .map((f) => `${f.hidden ? '[HIDDEN] ' : ''}${f.name} (${f.size || '--'})`)
          .join('\n');
        out.push({ type: 'out', text: list });
        break;
      }
      case 'cat': {
        const target = INITIAL_FILES.find(
          (f) => f.name.toLowerCase() === arg.toLowerCase()
        );
        if (!target) {
          sound.playError();
          out.push({ type: 'err', text: `cat: ${arg || '<empty>'}: No such file` });
        } else if (target.lockedPassword) {
          sound.playError();
          out.push({ type: 'err', text: `cat: ${target.name} is encrypted. Open in File Explorer.` });
        } else {
          out.push({ type: 'out', text: target.content || '(binary file)' });
        }
        break;
      }
      case 'decode': {
        if (!arg) {
          out.push({ type: 'err', text: 'Usage: decode <base64_string>' });
          break;
        }
        try {
          const decoded = atob(arg);
          sound.playUnlock();
          out.push({ type: 'out', text: `Decoded: ${decoded}` });
        } catch {
          sound.playError();
          out.push({ type: 'err', text: 'Invalid Base64 input.' });
        }
        break;
      }
      case 'netstat':
        out.push({
          type: 'out',
          text: [
            'ACTIVE / RECENT CONNECTIONS:',
            '  192.168.1.14:443   -> harbor-news.local     ESTABLISHED',
            '  192.168.1.14:5120  -> maps.local            TIME_WAIT (11:21 PM)',
            '  10.44.8.91:9001    -> @jvance_ops_relay     BLOCKED (11:51 PM)',
          ].join('\n'),
        });
        break;
      case 'whoami':
        out.push({
          type: 'out',
          text: `${CASE_CONFIG.ownerName} (${CASE_CONFIG.ownerHandle}) — ${CASE_CONFIG.laptopName}`,
        });
        break;
      case 'clear':
        setLines([]);
        return;
      default:
        sound.playError();
        out.push({ type: 'err', text: `${cmd}: command not found. Type "help".` });
    }

    pushLines(out);
  };

  return (
    <div className="flex flex-col h-full bg-black/85 text-slate-200 font-mono text-xs p-3.5">
      <div className="flex-1 overflow-y-auto space-y-2">
        {lines.map((line) => (
          <pre
            key={line.id}
            className={`whitespace-pre-wrap leading-relaxed ${
              line.type === 'cmd'
                ? 'text-sky-400 font-semibold'
                : line.type === 'err'
                ? 'text-rose-400'
                : 'text-emerald-300/90'
            }`}
          >
            {line.text}
          </pre>
        ))}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sound.playKeyTick();
          runCommand(input);
          setInput('');
        }}
        className="flex items-center gap-2 pt-2 border-t border-white/10 mt-2"
      >
        <span className="text-slate-200 font-semibold shrink-0">PS C:\Users\Maya&gt;</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a command..."
          autoFocus
          className="flex-1 bg-transparent text-white focus:outline-none"
        />
      </form>
    </div>
  );
};
