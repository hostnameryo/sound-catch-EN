import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Mic, RotateCcw, Volume2 } from 'lucide-react';
import type {
  DrillItem,
  LegendVisibility,
  PlaybackSpeed,
  StepMode,
} from '../types/learning';
import { speakSentence, stopSpeaking } from '../utils/speech';
import { ControlToolbar } from './ControlToolbar';
import { TokenSentenceCard } from './TokenSentenceCard';

interface DrillModeProps {
  item: DrillItem;
  step: StepMode;
  onStepChange: (step: StepMode) => void;
  speed: PlaybackSpeed;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  legendVisibility: LegendVisibility;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onRegisterReplay: (fn: () => void) => void;
}

type DrillStage = 1 | 2 | 3 | 4;

const STAGE_INFO: Array<{ stage: DrillStage; label: string; sub: string }> = [
  { stage: 1, label: 'Step 1', sub: '英語だけ聴く' },
  { stage: 2, label: 'Step 2', sub: 'ヒント・色分け' },
  { stage: 3, label: 'Step 3', sub: '日本語訳と音' },
  { stage: 4, label: 'Step 4', sub: 'シャドーイング' },
];

export function DrillMode({
  item,
  step,
  onStepChange,
  speed,
  onSpeedChange,
  legendVisibility,
  isCompleted,
  onToggleComplete,
  onRegisterReplay,
}: DrillModeProps) {
  const [stage, setStage] = useState<DrillStage>(1);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setStage(1);
    onStepChange('english-only');
    setIsPlaying(false);
    stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);

  const playDrill = (overrideSpeed?: PlaybackSpeed) => {
    speakSentence({
      text: item.en,
      speaker: item.speaker,
      speed: overrideSpeed ?? speed,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  useEffect(() => {
    onRegisterReplay(() => playDrill());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id, speed]);

  const goToStage = (nextStage: DrillStage) => {
    setStage(nextStage);
    if (nextStage === 1) {
      onStepChange('english-only');
    } else if (nextStage === 2) {
      onStepChange('hint');
    } else {
      onStepChange('translation');
    }
    if (nextStage === 4) {
      playDrill();
    }
  };

  const handleToolbarStepChange = (nextStep: StepMode) => {
    onStepChange(nextStep);
    if (nextStep === 'english-only') setStage(1);
    else if (nextStep === 'hint') setStage(2);
    else if (stage < 3) setStage(3);
  };

  return (
    <div className="space-y-5">
      {/* 4-Step Progress Strip matching the reference video workflow */}
      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        role="group"
        aria-label="4ステップ音声変化ドリル"
      >
        {STAGE_INFO.map((s) => {
          const active = stage === s.stage;
          const passed = stage > s.stage;
          return (
            <button
              key={s.stage}
              type="button"
              onClick={() => goToStage(s.stage)}
              className={`flex min-h-[54px] cursor-pointer flex-col items-start justify-center rounded-2xl border px-3.5 py-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8537f] ${
                active
                  ? s.stage === 4
                    ? 'border-[#2e8e5a] bg-[#eff8f2] shadow-sm'
                    : 'border-[#e8537f] bg-white shadow-sm'
                  : passed
                    ? 'border-[#ded4c8] bg-white/85'
                    : 'border-[#e8dfd5] bg-white/55 opacity-75 hover:opacity-100'
              }`}
            >
              <span
                className={`font-mono text-[11px] font-semibold ${
                  active
                    ? s.stage === 4
                      ? 'text-[#1c6a40]'
                      : 'text-[#b52552]'
                    : 'text-[#6b7582]'
                }`}
              >
                {s.label}
              </span>
              <span className="font-jp text-xs font-bold text-[#1f242b] sm:text-[13px]">
                {s.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* Control Toolbar */}
      <ControlToolbar
        step={step}
        onStepChange={handleToolbarStepChange}
        onReplay={() => playDrill()}
        onStop={() => {
          stopSpeaking();
          setIsPlaying(false);
        }}
        isPlaying={isPlaying}
        speed={speed}
        onSpeedChange={onSpeedChange}
      />

      {/* Focus pattern metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-jp text-xs text-[#55606e]">
          <span className="font-mono font-semibold text-[#b52552]">{item.level}</span>
          <span aria-hidden="true">·</span>
          <span>{item.category}</span>
          {step !== 'english-only' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[#1c6a40]">
                {item.focusPattern}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleComplete}
          className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1 font-jp text-xs font-bold transition-colors ${
            isCompleted
              ? 'border-[#2e8e5a] bg-[#eff8f2] text-[#1c6a40]'
              : 'border-[#ded4c8] bg-white/80 text-[#525c6a] hover:bg-white'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{isCompleted ? '練習済み' : '完了にする'}</span>
        </button>
      </div>

      {/* Main Card */}
      <TokenSentenceCard
        tokens={item.tokens}
        step={step}
        ja={item.ja}
        audioNotes={item.audioNotes}
        legendVisibility={legendVisibility}
        isPlaying={isPlaying}
        showRadar={stage === 1 && isPlaying}
        onPlay={() => playDrill()}
      />

      {/* Stage Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5dbd0] bg-white/90 px-5 py-4 backdrop-blur-sm">
        {stage < 4 ? (
          <>
            <div className="font-jp text-xs text-[#4f5866] sm:text-sm">
              {stage === 1 && '聞こえた単語だけを頭の中で拾ってみましょう。'}
              {stage === 2 && 'ピンクの強勢語から意味を予想し、青い弱形と緑の連結を確認しましょう。'}
              {stage === 3 && `実際のつながった音の目安：${item.linkedForm}`}
            </div>

            <button
              type="button"
              onClick={() => goToStage((stage + 1) as DrillStage)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1f242b] px-4 py-2 font-jp text-sm font-bold text-white transition-colors hover:bg-[#313a45]"
            >
              <span>Step {stage + 1} へ</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </>
        ) : (
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Mic className="mt-0.5 h-4 w-4 shrink-0 text-[#2e8e5a]" />
              <div className="font-jp text-xs leading-relaxed text-[#253b2e] sm:text-sm">
                <span className="font-bold text-[#1c6a40]">シャドーイングのコツ：</span>
                {item.shadowTip}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => playDrill(0.75)}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#c6e2d2] bg-[#eff8f2] px-3.5 py-1.5 font-jp text-xs font-bold text-[#1c6a40] hover:bg-[#e1f4e8]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>0.75xで真似る</span>
              </button>
              <button
                type="button"
                onClick={() => playDrill(1)}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#2e8e5a] px-3.5 py-1.5 font-jp text-xs font-bold text-white hover:bg-[#247348]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>1.0xで仕上げ</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
