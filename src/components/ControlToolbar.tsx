import { Languages, Lightbulb, RotateCcw, Volume2, Square } from 'lucide-react';
import type { PlaybackSpeed, StepMode } from '../types/learning';

interface ControlToolbarProps {
  step: StepMode;
  onStepChange: (step: StepMode) => void;
  onReplay: () => void;
  onStop?: () => void;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  compact?: boolean;
}

export function ControlToolbar({
  step,
  onStepChange,
  onReplay,
  onStop,
  isPlaying,
  speed,
  onSpeedChange,
  compact = false,
}: ControlToolbarProps) {
  const stepButtons: Array<{
    id: StepMode;
    label: string;
    shortcut: string;
    icon: typeof Volume2;
  }> = [
    { id: 'english-only', label: '英語だけ', shortcut: '1', icon: Volume2 },
    { id: 'hint', label: 'ヒント', shortcut: '2', icon: Lightbulb },
    { id: 'translation', label: '日本語訳', shortcut: '3', icon: Languages },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div
        className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#e5dbd0] bg-white/90 p-1 shadow-[0_2px_8px_rgba(68,52,38,0.05)] backdrop-blur-sm"
        role="tablist"
        aria-label="表示ステップ切替"
      >
        {stepButtons.map((btn) => {
          const Icon = btn.icon;
          const active = step === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStepChange(btn.id)}
              title={`ショートカット: ${btn.shortcut}`}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3.5 py-1.5 font-jp text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8537f] ${
                active
                  ? btn.id === 'english-only'
                    ? 'bg-[#1f242b] text-white shadow-sm'
                    : btn.id === 'hint'
                      ? 'bg-[#e8537f] text-white shadow-sm'
                      : 'bg-[#2e8e5a] text-white shadow-sm'
                  : 'text-[#495361] hover:bg-[#faf4ee] hover:text-[#1f242b]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{btn.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        {/* Speed Toggle */}
        <div
          className="inline-flex items-center rounded-xl border border-[#e5dbd0] bg-white/90 p-0.5"
          role="group"
          aria-label="再生速度"
        >
          {([0.75, 1] as PlaybackSpeed[]).map((rate) => {
            const active = speed === rate;
            return (
              <button
                key={rate}
                type="button"
                onClick={() => onSpeedChange(rate)}
                className={`min-h-[34px] cursor-pointer whitespace-nowrap shrink-0 rounded-[9px] px-2.5 font-mono text-xs font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1f242b] ${
                  active
                    ? 'bg-[#f1e9e0] text-[#1f242b]'
                    : 'text-[#6c7582] hover:text-[#1f242b]'
                }`}
              >
                {rate === 0.75 ? '0.75x' : '1.0x'}
              </button>
            );
          })}
        </div>

        {/* Replay / Stop button */}
        <button
          type="button"
          onClick={() => {
            if (isPlaying && onStop) {
              onStop();
            } else {
              onReplay();
            }
          }}
          title="ショートカット: Space"
          className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border px-3.5 py-1.5 font-jp text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8537f] ${
            isPlaying
              ? 'border-[#e8537f] bg-[#fff1f5] text-[#c42e5c] hover:bg-[#ffe4ec]'
              : 'border-[#dcd1c5] bg-white text-[#1f242b] shadow-[0_2px_6px_rgba(68,52,38,0.06)] hover:border-[#c9baa9] hover:bg-[#fcf9f5]'
          }`}
        >
          {isPlaying ? (
            <>
              <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
              <span>停止</span>
            </>
          ) : (
            <>
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>{compact ? '再生' : 'もう一回'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
