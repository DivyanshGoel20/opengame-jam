import React, { useEffect, useState } from 'react';
import { Disc3, FileText, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { INITIAL_TRACKS } from '../../data/caseData';
import { sound } from '../../utils/sound';

const formatTime = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

export const MusicApp: React.FC = () => {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [showLyrics, setShowLyrics] = useState(true);

  const track = INITIAL_TRACKS[trackIndex];

  useEffect(() => {
    if (!isPlaying) {
      sound.stopMusicLoop();
      return;
    }

    sound.startMusicLoop(track.bpm, track.baseFreq);
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= track.durationSec) {
          setTrackIndex((i) => (i + 1) % INITIAL_TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(id);
      sound.stopMusicLoop();
    };
  }, [isPlaying, track]);

  const selectTrack = (idx: number) => {
    sound.playClick();
    setTrackIndex(idx);
    setElapsed(0);
    setIsPlaying(true);
  };

  return (
    <div className="flex flex-col h-full text-slate-200">
      <div className="flex-1 flex min-h-0">
        {/* Tracklist */}
        <div className="w-60 shrink-0 border-r border-white/10 bg-slate-900/70 p-3 overflow-y-auto space-y-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1 mb-2">
            SoundWave • Saved Tracks
          </div>
          {INITIAL_TRACKS.map((t, idx) => {
            const active = idx === trackIndex;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => selectTrack(idx)}
                className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500/15 border border-emerald-400/30 text-white'
                    : 'hover:bg-white/5 border border-transparent text-slate-300'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-md bg-gradient-to-br ${t.coverGradient} flex items-center justify-center shrink-0`}
                >
                  <Disc3 className={`w-4 h-4 text-white/80 ${active && isPlaying ? 'animate-spin' : ''}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium truncate">{t.title}</div>
                  <div className="text-[10px] text-slate-400 truncate">{t.artist}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Now Playing + Lyrics */}
        <div className="flex-1 p-5 flex flex-col justify-between bg-slate-950/50 overflow-y-auto">
          <div className="flex items-center gap-4">
            <div
              className={`w-24 h-24 rounded-xl bg-gradient-to-br ${track.coverGradient} shadow-xl flex items-center justify-center shrink-0 border border-white/10`}
            >
              <Disc3 className={`w-10 h-10 text-white/80 ${isPlaying ? 'animate-spin' : ''}`} />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
                Now Playing
              </div>
              <h2 className="text-lg font-bold text-white truncate">{track.title}</h2>
              <p className="text-xs text-slate-400">
                {track.artist} • {track.album}
              </p>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowLyrics((v) => !v);
                }}
                className="mt-2 inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 text-slate-200 cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                {showLyrics ? 'Hide Lyrics' : 'Show Lyrics'}
              </button>
            </div>
          </div>

          {showLyrics && (
            <div className="my-4 flex-1 rounded-xl bg-white/5 border border-white/10 p-4 overflow-y-auto">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Track Lyrics / Notes
              </div>
              <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono leading-relaxed">
                {track.lyrics}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="h-20 px-5 border-t border-white/10 bg-slate-900/90 flex flex-col justify-center gap-2">
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() =>
              selectTrack((trackIndex - 1 + INITIAL_TRACKS.length) % INITIAL_TRACKS.length)
            }
            className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setIsPlaying((p) => !p);
            }}
            className="w-9 h-9 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => selectTrack((trackIndex + 1) % INITIAL_TRACKS.length)}
            className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="w-9 text-right">{formatTime(elapsed)}</span>
          <input
            type="range"
            min={0}
            max={track.durationSec}
            value={elapsed}
            onChange={(e) => setElapsed(Number(e.target.value))}
            className="flex-1 accent-emerald-400 h-1 cursor-pointer"
          />
          <span className="w-9">{formatTime(track.durationSec)}</span>
        </div>
      </div>
    </div>
  );
};
