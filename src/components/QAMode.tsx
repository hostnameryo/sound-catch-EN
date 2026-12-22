import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Eye, MessageSquare, Sparkles, Volume2 } from 'lucide-react';
import type {
  LegendVisibility,
  PlaybackSpeed,
  QAItem,
  ReplyOption,
  ReplyTone,
  StepMode,
} from '../types/learning';
import { speakSentence, stopSpeaking } from '../utils/speech';
import { ControlToolbar } from './ControlToolbar';
import { TokenSentenceCard } from './TokenSentenceCard';

interface QAModeProps {
  item: QAItem;
  step: StepMode;
  onStepChange: (step: StepMode) => void;
  speed: PlaybackSpeed;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  legendVisibility: LegendVisibility;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onRegisterReplay: (fn: () => void) => void;
}

const TONE_META: Record<ReplyTone, { label: string; desc: string; activeClass: string; badgeClass: string }> = {
  casual: {
    label: 'カジュアル',
    desc: '同僚・友人に',
    activeClass: 'border-[#e8537f] bg-[#fff5f8]',
    badgeClass: 'bg-[#ffe4ec] text-[#b52552]',
  },
  polite: {
    label: '丁寧',
    desc: '上司・初対面に',
    activeClass: 'border-[#2e8e5a] bg-[#eff8f2]',
    badgeClass: 'bg-[#d9f0e2] text-[#1c6a40]',
  },
  hedged: {
    label: '濁す・保留',
    desc: '角を立てずに返す',
    activeClass: 'border-[#7aa6e3] bg-[#eef4ff]',
    badgeClass: 'bg-[#dce9fc] text-[#285399]',
  },
};

export function QAMode({
  item,
  step,
  onStepChange,
  speed,
  onSpeedChange,
  legendVisibility,
  isCompleted,
  onToggleComplete,
  onRegisterReplay,
}: QAModeProps) {
  const [playingTarget, setPlayingTarget] = useState<'question' | ReplyTone | null>(null);
  const [selectedTone, setSelectedTone] = useState<ReplyTone | null>(null);
  const [showReplyAnalysis, setShowReplyAnalysis] = useState(false);

  useEffect(() => {
    setSelectedTone(null);
    setShowReplyAnalysis(false);
    setPlayingTarget(null);
    stopSpeaking();
  }, [item.id]);

  const playQuestion = () => {
    speakSentence({
      text: item.en,
      speaker: item.speaker,
      speed,
      onStart: () => setPlayingTarget('question'),
      onEnd: () => setPlayingTarget(null),
      onError: () => setPlayingTarget(null),
    });
  };

  const playReply = (option: ReplyOption) => {
    const replySpeaker = item.speaker === 'A' ? 'B' : 'A';
    speakSentence({
      text: option.en,
      speaker: replySpeaker,
      speed,
      onStart: () => setPlayingTarget(option.tone),
      onEnd: () => setPlayingTarget(null),
      onError: () => setPlayingTarget(null),
    });
  };

  useEffect(() => {
    onRegisterReplay(playQuestion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id, speed]);

  const handleSelectReply = (option: ReplyOption) => {
    setSelectedTone(option.tone);
    setShowReplyAnalysis(true);
    playReply(option);
  };

  const selectedOption = item.replyOptions.find((o) => o.tone === selectedTone) ?? null;

  return (
    <div className="space-y-5">
      {/* Control Toolbar */}
      <ControlToolbar
        step={step}
        onStepChange={onStepChange}
        onReplay={playQuestion}
        onStop={() => {
          stopSpeaking();
          setPlayingTarget(null);
        }}
        isPlaying={playingTarget === 'question'}
        speed={speed}
        onSpeedChange={onSpeedChange}
      />

      {/* Question Context Row (no pill clutter — clean text with dot separators) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-jp text-xs text-[#55606e]">
          <span className="font-mono font-semibold text-[#b52552]">{item.level}</span>
          <span aria-hidden="true">·</span>
          <span>{item.category}</span>
          <span aria-hidden="true">·</span>
          <span>{item.situation}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[#6b7582]">
            Speaker {item.speaker}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleComplete}
          className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1 font-jp text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e8e5a] ${
            isCompleted
              ? 'border-[#2e8e5a] bg-[#eff8f2] text-[#1c6a40]'
              : 'border-[#ded4c8] bg-white/80 text-[#525c6a] hover:bg-white'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{isCompleted ? '練習済み' : '完了にする'}</span>
        </button>
      </div>

      {/* Main Question Card */}
      <TokenSentenceCard
        tokens={item.tokens}
        step={step}
        ja={item.ja}
        audioNotes={item.audioNotes}
        legendVisibility={legendVisibility}
        isPlaying={playingTarget === 'question'}
        showRadar={step === 'english-only' && playingTarget === 'question'}
        onPlay={playQuestion}
      />

      {/* Question Intent Callout (shown when Hint or Translation is active) */}
      {step !== 'english-only' && (
        <div className="animate-card-reveal flex items-start gap-2.5 rounded-2xl border border-[#e5dbd0] bg-[#fcfaf7]/90 px-4 py-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#e8537f]" />
          <div className="font-jp text-xs leading-relaxed text-[#374151] sm:text-sm">
            <span className="font-bold text-[#1f242b]">質問の意図：</span>
            {item.questionIntent}
          </div>
        </div>
      )}

      {/* Tone-Varied Reply Trainer */}
      <section
        aria-label="自然な返答を選ぶ練習"
        className="rounded-3xl border border-[#e5dbd0] bg-white/85 p-5 shadow-[0_8px_28px_rgba(68,52,38,0.05)] backdrop-blur-sm sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#2e8e5a]" />
            <h2 className="font-jp text-base font-bold text-[#1f242b]">
              あなたならどう返す？（トーン違いの3択）
            </h2>
          </div>

          {!showReplyAnalysis && (
            <button
              type="button"
              onClick={() => {
                setSelectedTone('casual');
                setShowReplyAnalysis(true);
              }}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 font-jp text-xs font-bold text-[#4b5563] hover:bg-[#f5efe8] hover:text-[#1f242b]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>解説をすべて見る</span>
            </button>
          )}
        </div>

        {/* 3 Reply Option Cards */}
        <div className="grid gap-3 md:grid-cols-3">
          {item.replyOptions.map((opt) => {
            const meta = TONE_META[opt.tone];
            const isSelected = selectedTone === opt.tone;
            const isThisPlaying = playingTarget === opt.tone;

            return (
              <div
                key={opt.tone}
                className={`flex flex-col justify-between rounded-2xl border-2 p-4 transition-all ${
                  isSelected
                    ? `${meta.activeClass} shadow-[0_4px_14px_rgba(31,36,43,0.06)]`
                    : 'border-[#e8dfd5] bg-white hover:border-[#cfc3b5]'
                }`}
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 font-jp text-[11px] font-bold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="font-jp text-[11px] text-[#6b7280]">{meta.desc}</span>
                    </div>
                    {opt.isBestFit && showReplyAnalysis && (
                      <span className="inline-flex items-center gap-0.5 font-jp text-[10px] font-bold text-[#1c6a40]">
                        <Check className="h-3 w-3" />
                        王道
                      </span>
                    )}
                  </div>

                  <p className="text-[15px] font-bold leading-snug text-[#1f242b]">
                    {opt.en}
                  </p>
                  {showReplyAnalysis && (
                    <p className="animate-card-reveal mt-1.5 font-jp text-xs leading-relaxed text-[#4b5563]">
                      {opt.ja}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2 pt-2 border-t border-[#efe7dd]/80">
                  <button
                    type="button"
                    onClick={() => handleSelectReply(opt)}
                    className={`inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 font-jp text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f242b] ${
                      isSelected
                        ? 'bg-[#1f242b] text-white'
                        : 'bg-[#f4eee7] text-[#1f242b] hover:bg-[#e8dfd4]'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{isThisPlaying ? '再生中…' : 'この返答を試す'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Reply Detailed Sound Breakdown & Why Natural */}
        {selectedOption && showReplyAnalysis && (
          <div className="animate-card-reveal mt-5 space-y-3 border-t border-[#ede4da] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-jp text-xs font-bold text-[#1f242b]">
                選択した返答の音の強弱（{TONE_META[selectedOption.tone].label}）
              </p>
              <span className="font-jp text-[11px] text-[#55606e]">
                {selectedOption.nuance}
              </span>
            </div>

            <TokenSentenceCard
              tokens={selectedOption.tokens}
              step="translation"
              ja={selectedOption.ja}
              legendVisibility={legendVisibility}
              size="md"
              hideFooterTranslation
            />

            <div className="rounded-xl border border-[#dfece4] bg-[#f4faf6] px-4 py-3">
              <p className="font-jp text-xs leading-relaxed text-[#1f3b2b] sm:text-sm">
                <span className="font-bold text-[#1c6a40]">なぜ自然？ </span>
                {selectedOption.whyNatural}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
