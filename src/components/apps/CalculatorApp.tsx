import React, { useState } from 'react';
import { History } from 'lucide-react';
import { sound } from '../../utils/sound';

interface HistoryItem {
  expr: string;
  result: string;
}

export const CalculatorApp: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [prevVal, setPrevVal] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [resetNext, setResetNext] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([
    { expr: '18.40 + 5.75 =', result: '24.15' },
    { expr: '34.5 + 18.2 - 12 =', result: '40.7' },
  ]);

  const inputDigit = (d: string) => {
    sound.playClick();
    if (resetNext || display === '0') {
      setDisplay(d);
      setResetNext(false);
    } else {
      setDisplay(display + d);
    }
  };

  const inputDot = () => {
    sound.playClick();
    if (resetNext) {
      setDisplay('0.');
      setResetNext(false);
      return;
    }
    if (!display.includes('.')) setDisplay(display + '.');
  };

  const compute = (a: number, b: number, operator: string) => {
    switch (operator) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return b === 0 ? NaN : a / b;
      default:
        return b;
    }
  };

  const handleOp = (nextOp: string) => {
    sound.playClick();
    const cur = parseFloat(display);
    if (prevVal !== null && op && !resetNext) {
      const res = compute(prevVal, cur, op);
      const resStr = Number.isNaN(res) ? 'Error' : String(Number(res.toFixed(8)));
      setDisplay(resStr);
      setPrevVal(Number.isNaN(res) ? null : res);
    } else {
      setPrevVal(cur);
    }
    setOp(nextOp);
    setResetNext(true);
  };

  const handleEquals = () => {
    sound.playClick();
    if (prevVal === null || !op) return;
    const cur = parseFloat(display);
    const res = compute(prevVal, cur, op);
    const resStr = Number.isNaN(res) ? 'Cannot divide by zero' : String(Number(res.toFixed(8)));
    setHistory((h) => [{ expr: `${prevVal} ${op} ${cur} =`, result: resStr }, ...h].slice(0, 12));
    setDisplay(resStr);
    setPrevVal(null);
    setOp(null);
    setResetNext(true);
  };

  const handleClear = () => {
    sound.playClick();
    setDisplay('0');
    setPrevVal(null);
    setOp(null);
    setResetNext(false);
  };

  const handleBackspace = () => {
    sound.playClick();
    if (resetNext || display.length <= 1) {
      setDisplay('0');
      setResetNext(false);
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const buttons = [
    { label: '%', action: () => setDisplay(String(parseFloat(display) / 100)) },
    { label: 'CE', action: () => setDisplay('0') },
    { label: 'C', action: handleClear },
    { label: '⌫', action: handleBackspace },
    { label: '7', action: () => inputDigit('7'), num: true },
    { label: '8', action: () => inputDigit('8'), num: true },
    { label: '9', action: () => inputDigit('9'), num: true },
    { label: '÷', action: () => handleOp('÷') },
    { label: '4', action: () => inputDigit('4'), num: true },
    { label: '5', action: () => inputDigit('5'), num: true },
    { label: '6', action: () => inputDigit('6'), num: true },
    { label: '×', action: () => handleOp('×') },
    { label: '1', action: () => inputDigit('1'), num: true },
    { label: '2', action: () => inputDigit('2'), num: true },
    { label: '3', action: () => inputDigit('3'), num: true },
    { label: '-', action: () => handleOp('-') },
    { label: '±', action: () => setDisplay(String(-parseFloat(display))) },
    { label: '0', action: () => inputDigit('0'), num: true },
    { label: '.', action: inputDot, num: true },
    { label: '+', action: () => handleOp('+') },
  ];

  return (
    <div className="flex h-full bg-[#202020] text-white select-none">
      <div className="flex-1 flex flex-col p-3">
        {/* Top bar */}
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="text-xs font-semibold text-slate-200">Standard</span>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowHistory((v) => !v);
            }}
            className={`p-1.5 rounded-md transition-colors cursor-default ${
              showHistory ? 'bg-white/15 text-white' : 'hover:bg-white/10 text-slate-300'
            }`}
            title="History"
          >
            <History className="w-4 h-4" />
          </button>
        </div>

        {/* Display */}
        <div className="px-2 py-4 text-right">
          <div className="text-xs text-slate-400 h-4">
            {prevVal !== null && op ? `${prevVal} ${op}` : ''}
          </div>
          <div className="text-4xl font-semibold tracking-tight truncate mt-1">{display}</div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-1.5 flex-1">
          {buttons.map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.action}
              className={`rounded-md text-sm font-medium transition-colors cursor-default ${
                btn.num
                  ? 'bg-[#3b3b3b] hover:bg-[#323232] text-white'
                  : 'bg-[#2c2c2c] hover:bg-[#363636] text-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleEquals}
            className="col-span-4 py-2.5 rounded-md bg-[#4cc2ff] hover:bg-[#60cdff] text-slate-950 font-semibold text-base transition-colors cursor-default"
          >
            =
          </button>
        </div>
      </div>

      {showHistory && (
        <div className="w-48 border-l border-white/10 bg-[#1a1a1a] p-3 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-300 mb-3">History</div>
          <div className="space-y-3">
            {history.map((item, idx) => (
              <div key={idx} className="text-right">
                <div className="text-[11px] text-slate-400">{item.expr}</div>
                <div className="text-sm font-semibold text-white">{item.result}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
