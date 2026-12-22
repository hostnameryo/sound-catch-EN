import { useEffect, useState } from 'react';
import { CheckCircle2, Play, Square, Volume2 } from 'lucide-react';
import type {
  ConversationItem,
  LegendVisibility,
  PlaybackSpeed,
  StepMode,
} from '../types/learning';
import { speakSentence, speakSequence, stopSpeaking } from '../utils/speech';
import { ControlToolbar } from './ControlToolbar';
import { TokenSentenceCard } from './TokenSentenceCard';

interface ConversationModeProps {
  item: ConversationItem;
  step: StepMode;
  onStepChange: (step: StepMode) => void;
  speed: PlaybackSpeed;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  legendVisibility: LegendVisibility;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onRegisterReplay: (fn: () => void) => void;
}

export function ConversationMode({
  item,
  step,
  onStepChange,
  speed,
  onSpeedChange,
  legendVisibility,
  isCompleted,
  onToggleComplete,
  onRegisterReplay,
}: ConversationModeProps) {
  const [activeTurnIdx, setActiveTurnIdx] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [turnStepOverrides, setTurnStepOverrides] = useState<Record<number, StepMode>>({});

  useEffect(() => {
    setActiveTurnIdx(null);
    setIsPlayingAll(false);
    setTurnStepOverrides({});
    stopSpeaking();
  }, [item.id]);

  // Reset per-turn overrides whenever user switches global step
  const handleGlobalStepChange = (nextStep: StepMode) => {
    setTurnStepOverrides({});
    onStepChange(nextStep);
  };

  const playAll = () => {
    setIsPlayingAll(true);
    speakSequence(
      item.turns.map((t) => ({ text: t.en, speaker: t.speaker })),
      speed,
      {
        onTurnStart: (idx) => setActiveTurnIdx(idx),
        onComplete: () => {
          setIsPlayingAll(false);
          setActiveTurnIdx(null);
        },
        onError: () => {
          setIsPlayingAll(false);
          setActiveTurnIdx(null);
        },
      }
    );
  };

  const playTurn = (idx: number) => {
    const turn = item.turns[idx];
    if (!turn) return;
    setIsPlayingAll(false);
    speakSentence({
      text: turn.en,
      speaker: turn.speaker,
      speed,
      onStart: () => setActiveTurnIdx(idx),
      onEnd: () => setActiveTurnIdx(null),
      onError: () => setActiveTurnIdx(null),
    });
  };

  const stopAll = () => {
    stopSpeaking();
    setIsPlayingAll(false);
    setActiveTurnIdx(null);
  };

  useEffect(() => {
    onRegisterReplay(playAll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id, speed]);

  const setTurnStep = (idx: number, next: StepMode) => {
    setTurnStepOverrides((prev) => ({ ...prev, [idx]: next }));
  };

  return (
    <div className="space-y-5">
      {/* Global Control Toolbar */}
      <ControlToolbar
        step={step}
        onStepChange={handleGlobalStepChange}
        onReplay={playAll}
        onStop={stopAll}
        isPlaying={isPlayingAll}
        speed={speed}
        onSpeedChange={onSpeedChange}
      />

      {/* Dialogue Header & Full Play Action */}
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#e5dbd0] bg-white/88 px-5 py-4 backdrop-blur-sm">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-jp text-xs text-[#55606e]">
            <span className="font-mono font-semibold text-[#b52552]">{item.level}</span>
            <span aria-hidden="true">·</span>
            <span>{item.category}</span>
            <span aria-hidden="true">·</span>
            <span>{item.turns.length}ターン</span>
          </div>
          <h2 className="mt-1 font-jp text-lg font-bold text-[#1f242b] sm:text-xl">
            {item.title}
          </h2>
          <p className="mt-0.5 font-jp text-xs text-[#55606e] sm:text-sm">
            {item.situation}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => (isPlayingAll ? stopAll() : playAll())}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 font-jp text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8537f] ${
              isPlayingAll
                ? 'bg-[#e8537f] text-white shadow-sm'
                : 'bg-[#1f242b] text-white hover:bg-[#333b46]'
            }`}
          >
            {isPlayingAll ? (
              <>
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>会話停止</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>A/B通して再生</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleComplete}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 font-jp text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e8e5a] ${
              isCompleted
                ? 'border-[#2e8e5a] bg-[#eff8f2] text-[#1c6a40]'
                : 'border-[#ded4c8] bg-white text-[#525c6a] hover:bg-[#faf6f2]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{isCompleted ? '学習済み' : '完了'}</span>
          </button>
        </div>
      </div>

      {/* Turns List */}
      <div className="space-y-4">
        {item.turns.map((turn, idx) => {
          const isA = turn.speaker === 'A';
          const isActive = activeTurnIdx === idx;
          const effectiveStep = turnStepOverrides[idx] ?? step;

          return (
            <article
              key={`${item.id}-turn-${idx}`}
              className={`rounded-3xl border-2 p-4 transition-all duration-200 sm:p-5 ${
                isActive
                  ? isA
                    ? 'border-[#e8537f] bg-white shadow-[0_8px_28px_rgba(232,83,127,0.12)]'
                    : 'border-[#5a90dc] bg-white shadow-[0_8px_28px_rgba(90,144,220,0.14)]'
                  : 'border-[#e5dbd0] bg-white/82'
              }`}
            >
              {/* Turn Header: Speaker badge + per-turn play + per-turn reveal switcher */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold text-white ${
                      isA ? 'bg-[#e8537f]' : 'bg-[#4f86d6]'
                    }`}
                  >
                    {turn.speaker}
                  </span>
                  <div className="flex flex-col leading-tight">
                    <span className="font-jp text-xs font-bold text-[#1f242b]">
                      {turn.roleLabel}
                    </span>
                    <span className="font-mono text-[10px] text-[#6b7280]">
                      Turn {idx + 1} · {isActive ? '再生中' : 'en-US'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {/* Per-turn step switcher */}
                  <div className="inline-flex items-center rounded-lg border border-[#e5dbd0] bg-[#faf6f2] p-0.5">
                    {(
                      [
                        { id: 'english-only', label: '音のみ' },
                        { id: 'hint', label: 'ヒント' },
                        { id: 'translation', label: '訳' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTurnStep(idx, opt.id)}
                        className={`min-h-[28px] cursor-pointer whitespace-nowrap rounded-md px-2 font-jp text-[11px] font-bold transition-colors ${
                          effectiveStep === opt.id
                            ? 'bg-white text-[#1f242b] shadow-sm'
                            : 'text-[#6c7582] hover:text-[#1f242b]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Per-turn Play */}
                  <button
                    type="button"
                    onClick={() => playTurn(idx)}
                    className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 font-jp text-xs font-bold transition-colors ${
                      isActive
                        ? isA
                          ? 'border-[#e8537f] bg-[#fff5f8] text-[#b52552]'
                          : 'border-[#5a90dc] bg-[#eef4ff] text-[#285399]'
                        : 'border-[#dcd1c5] bg-white text-[#1f242b] hover:bg-[#faf4ee]'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5 shrink-0" />
                    <span>再生</span>
                  </button>
                </div>
              </div>

              <TokenSentenceCard
                tokens={turn.tokens}
                step={effectiveStep}
                ja={turn.ja}
                audioNotes={turn.audioNotes}
                legendVisibility={legendVisibility}
                isPlaying={isActive}
                onPlay={() => playTurn(idx)}
                size="md"
              />

              {effectiveStep === 'translation' && turn.nuance && (
                <p className="animate-card-reveal mt-3 px-1 font-jp text-xs leading-relaxed text-[#4f5866]">
                  <span className="font-bold text-[#1f242b]">ニュアンス：</span>
                  {turn.nuance}
                </p>
              )}
            </article>
          );
        })}
      </div>

      {/* Dialogue Takeaway */}
      {step === 'translation' && (
        <div className="animate-card-reveal rounded-2xl border border-[#dfece4] bg-[#f4faf6] px-5 py-3.5">
          <p className="font-jp text-xs leading-relaxed text-[#1f3b2b] sm:text-sm">
            <span className="font-bold text-[#1c6a40]">この会話のポイント：</span>
            {item.keyTakeaway}
          </p>
        </div>
      )}
    </div>
  );
}
