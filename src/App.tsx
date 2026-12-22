import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  Headphones,
  List,
  MessageCircleQuestion,
  MessagesSquare,
  Search,
  X,
} from 'lucide-react';
import { A2_CONVERSATION_DATA, A2_DRILL_DATA, A2_QA_DATA } from './data/a2Data';
import { CONVERSATION_DATA } from './data/conversationData';
import { DRILL_DATA } from './data/drillData';
import { B1_QA_EXTRA_A } from './data/qaB1ExtraA';
import { B1_QA_EXTRA_B } from './data/qaB1ExtraB';
import { B2_QA_EXTRA_A } from './data/qaB2ExtraA';
import { B2_QA_EXTRA_B } from './data/qaB2ExtraB';
import { QA_DATA } from './data/qaData';
import type {
  CustomDataset,
  LearningMode,
  LegendVisibility,
  LevelFilter,
  PlaybackSpeed,
  StepMode,
} from './types/learning';
import { ConversationMode } from './components/ConversationMode';
import { DrillMode } from './components/DrillMode';
import { JsonExtendModal } from './components/JsonExtendModal';
import { LegendPanel } from './components/LegendPanel';
import { QAMode } from './components/QAMode';
import { StudyBackdrop } from './components/StudyBackdrop';
import { isSpeechSupported, stopSpeaking } from './utils/speech';
import {
  clearCustomDataset,
  loadCustomDataset,
  loadProgress,
  saveCustomDataset,
  saveProgress,
} from './utils/storage';

const MODE_TABS: Array<{
  id: LearningMode;
  label: string;
  shortLabel: string;
  icon: typeof MessageCircleQuestion;
}> = [
  { id: 'qa', label: 'Q&A（聞いて答える）', shortLabel: 'Q&A', icon: MessageCircleQuestion },
  { id: 'conversation', label: 'A/B リアル会話', shortLabel: 'A/B 会話', icon: MessagesSquare },
  { id: 'drill', label: '音声変化ドリル', shortLabel: 'ドリル', icon: Headphones },
];

const LEVEL_OPTIONS: Array<{ id: LevelFilter; label: string; desc: string }> = [
  { id: 'A2', label: 'A2', desc: '基礎の日常・旅行・やさしいやり取り' },
  { id: 'B1', label: 'B1', desc: '日常・少し踏み込んだやり取り' },
  { id: 'B2', label: 'B2', desc: 'ニュアンス・遠回し・議論の入口' },
  { id: 'Mix', label: 'Mix', desc: 'A2 / B1 / B2 ミックス' },
];

export default function App() {
  const initialProgress = useMemo(() => loadProgress(), []);

  const [mode, setMode] = useState<LearningMode>(initialProgress.mode);
  const [levelFilter, setLevelFilter] = useState<LevelFilter>(initialProgress.levelFilter);
  const [speed, setSpeed] = useState<PlaybackSpeed>(initialProgress.speed);
  const [completedIds, setCompletedIds] = useState<string[]>(initialProgress.completedIds);
  const [customDataset, setCustomDataset] = useState<CustomDataset>(() => loadCustomDataset());

  const [step, setStep] = useState<StepMode>('english-only');
  const [activeIndex, setActiveIndex] = useState(0);
  const [legendVisibility, setLegendVisibility] = useState<LegendVisibility>({
    content: true,
    reduction: true,
    linking: true,
  });

  const [isListOpen, setIsListOpen] = useState(false);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [listQuery, setListQuery] = useState('');

  const replayRef = useRef<() => void>(() => {});
  const speechOk = useMemo(() => isSpeechSupported(), []);

  // Merge built-in JSON (A2 / B1 / B2) with user-extended localStorage datasets
  const allQA = useMemo(
    () => [
      ...A2_QA_DATA,
      ...QA_DATA,
      ...B1_QA_EXTRA_A,
      ...B1_QA_EXTRA_B,
      ...B2_QA_EXTRA_A,
      ...B2_QA_EXTRA_B,
      ...(customDataset.qa ?? []),
    ],
    [customDataset]
  );
  const allConversations = useMemo(
    () => [...A2_CONVERSATION_DATA, ...CONVERSATION_DATA, ...(customDataset.conversations ?? [])],
    [customDataset]
  );
  const allDrills = useMemo(
    () => [...A2_DRILL_DATA, ...DRILL_DATA, ...(customDataset.drills ?? [])],
    [customDataset]
  );

  const filteredQA = useMemo(
    () => (levelFilter === 'Mix' ? allQA : allQA.filter((item) => item.level === levelFilter)),
    [allQA, levelFilter]
  );
  const filteredConversations = useMemo(
    () =>
      levelFilter === 'Mix'
        ? allConversations
        : allConversations.filter((item) => item.level === levelFilter),
    [allConversations, levelFilter]
  );
  const filteredDrills = useMemo(
    () =>
      levelFilter === 'Mix' ? allDrills : allDrills.filter((item) => item.level === levelFilter),
    [allDrills, levelFilter]
  );

  const activeList =
    mode === 'qa'
      ? filteredQA
      : mode === 'conversation'
        ? filteredConversations
        : filteredDrills;

  const safeIndex = activeList.length === 0 ? 0 : Math.min(activeIndex, activeList.length - 1);
  const activeItem = activeList[safeIndex];

  // Reset index and stop speech when mode or level filter changes
  useEffect(() => {
    setActiveIndex(0);
    setStep('english-only');
    stopSpeaking();
  }, [mode, levelFilter]);

  // Persist user progress in localStorage
  useEffect(() => {
    saveProgress({
      completedIds,
      levelFilter,
      mode,
      speed,
    });
  }, [completedIds, levelFilter, mode, speed]);

  // Keyboard shortcuts for fluid study loop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'TEXTAREA' ||
          target.tagName === 'INPUT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (isJsonModalOpen) {
        if (e.key === 'Escape') setIsJsonModalOpen(false);
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        replayRef.current();
      } else if (e.key === '1') {
        setStep('english-only');
      } else if (e.key === '2') {
        setStep('hint');
      } else if (e.key === '3') {
        setStep('translation');
      } else if (e.key === 'ArrowRight') {
        if (activeList.length > 0) {
          setActiveIndex((prev) => (prev + 1) % activeList.length);
          setStep('english-only');
          stopSpeaking();
        }
      } else if (e.key === 'ArrowLeft') {
        if (activeList.length > 0) {
          setActiveIndex((prev) => (prev - 1 + activeList.length) % activeList.length);
          setStep('english-only');
          stopSpeaking();
        }
      } else if (e.key === 'Escape' && isListOpen) {
        setIsListOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeList.length, isJsonModalOpen, isListOpen]);

  const toggleLegend = (role: keyof LegendVisibility) => {
    setLegendVisibility((prev) => {
      const next = { ...prev, [role]: !prev[role] };
      // Prevent turning all three off simultaneously
      if (!next.content && !next.reduction && !next.linking) {
        return prev;
      }
      return next;
    });
  };

  const toggleComplete = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const completedInMode = activeList.filter((item) => completedIds.includes(item.id)).length;
  const totalCompleted = completedIds.length;
  const totalItems = allQA.length + allConversations.length + allDrills.length;

  const handleImportDataset = (merged: CustomDataset) => {
    setCustomDataset(merged);
    saveCustomDataset(merged);
  };

  const handleClearDataset = () => {
    setCustomDataset({});
    clearCustomDataset();
  };

  const goPrev = () => {
    if (activeList.length === 0) return;
    stopSpeaking();
    setStep('english-only');
    setActiveIndex((prev) => (prev - 1 + activeList.length) % activeList.length);
  };

  const goNext = () => {
    if (activeList.length === 0) return;
    stopSpeaking();
    setStep('english-only');
    setActiveIndex((prev) => (prev + 1) % activeList.length);
  };

  const activeLevelDesc = LEVEL_OPTIONS.find((l) => l.id === levelFilter)?.desc ?? '';

  return (
    <div className="relative min-h-screen pb-14">
      <StudyBackdrop />

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#e5dbd0]/85 bg-[#faf6f2]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:px-6">
          {/* Row 1: Brand + Progress + JSON Extend */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e8537f]/35 bg-white shadow-xs"
              >
                <span className="flex items-end gap-[2.5px]">
                  <span className="h-3.5 w-[3.5px] rounded-full bg-[#e8537f]" />
                  <span className="h-2.5 w-[3.5px] rounded-full bg-[#7aa6e3]" />
                  <span className="h-4 w-[3.5px] rounded-full bg-[#2e8e5a]" />
                </span>
              </div>
              <div className="min-w-0 leading-tight">
                <h1 className="truncate font-sans text-[17px] font-extrabold tracking-tight text-[#1f242b] sm:text-lg">
                  SoundCatch US
                </h1>
                <p className="truncate font-jp text-[11px] text-[#5c6674]">
                  A2〜B2 アメリカ英語・音声変化＆自然な返答
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden font-mono text-xs font-semibold tabular-nums text-[#4b5563] sm:inline">
                累計 {totalCompleted}/{totalItems}
              </span>
              <button
                type="button"
                onClick={() => setIsJsonModalOpen(true)}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#dcd1c5] bg-white px-3 py-1 font-jp text-xs font-bold text-[#1f242b] transition-colors hover:bg-[#f6efe7]"
              >
                <Database className="h-3.5 w-3.5 text-[#2e8e5a]" />
                <span>JSON追加</span>
              </button>
            </div>
          </div>

          {/* Row 2: Mode Tabs + Level Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <nav
              aria-label="学習モード切替"
              className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-[#e5dbd0] bg-white/85 p-1"
            >
              {MODE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMode(tab.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 py-1.5 font-jp text-xs font-bold transition-all sm:text-[13px] ${
                      active
                        ? 'bg-[#1f242b] text-white shadow-xs'
                        : 'text-[#4e5766] hover:bg-[#f5efe8] hover:text-[#1f242b]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <div
                className="inline-flex items-center rounded-xl border border-[#e5dbd0] bg-white/85 p-0.5"
                role="group"
                aria-label="CEFRレベル選択"
              >
                {LEVEL_OPTIONS.map((opt) => {
                  const active = levelFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLevelFilter(opt.id)}
                      title={opt.desc}
                      className={`min-h-[32px] cursor-pointer whitespace-nowrap shrink-0 rounded-[9px] px-3 font-mono text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#e8537f] text-white shadow-xs'
                          : 'text-[#55606e] hover:text-[#1f242b]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsListOpen(true)}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#dcd1c5] bg-white px-3 py-1 font-jp text-xs font-bold text-[#1f242b] hover:bg-[#f6efe7]"
              >
                <List className="h-3.5 w-3.5" />
                <span>一覧</span>
                <span className="font-mono text-[11px] tabular-nums text-[#6b7582]">
                  {completedInMode}/{activeList.length}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="mx-auto max-w-5xl px-4 pt-5 sm:px-6 sm:pt-6">
        {!speechOk && (
          <div className="mb-4 rounded-2xl border border-[#edd2aa] bg-[#fffaf0] px-4 py-3 font-jp text-xs text-[#7c5115]">
            お使いのブラウザは音声読み上げ（SpeechSynthesis）に対応していません。カード表示と色分けで学習を続けられます。
          </div>
        )}

        {/* Top Study Strip: Current Item Position + Interactive Sound-Change Legend */}
        <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-jp text-xs text-[#55606e]">
            <span className="font-mono text-sm font-semibold tabular-nums text-[#1f242b]">
              {activeList.length > 0 ? `${safeIndex + 1} / ${activeList.length}` : '0 / 0'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeLevelDesc}</span>
            <span aria-hidden="true" className="hidden lg:inline">·</span>
            <span className="hidden font-mono text-[11px] text-[#75808f] lg:inline">
              Space 再生 · 1/2/3 表示 · ←/→ 移動
            </span>
          </div>

          <LegendPanel visibility={legendVisibility} onToggle={toggleLegend} />
        </div>

        {/* Active Learning View */}
        {activeItem ? (
          <>
            {mode === 'qa' && (
              <QAMode
                item={filteredQA[safeIndex]}
                step={step}
                onStepChange={setStep}
                speed={speed}
                onSpeedChange={setSpeed}
                legendVisibility={legendVisibility}
                isCompleted={completedIds.includes(filteredQA[safeIndex].id)}
                onToggleComplete={() => toggleComplete(filteredQA[safeIndex].id)}
                onRegisterReplay={(fn) => {
                  replayRef.current = fn;
                }}
              />
            )}

            {mode === 'conversation' && (
              <ConversationMode
                item={filteredConversations[safeIndex]}
                step={step}
                onStepChange={setStep}
                speed={speed}
                onSpeedChange={setSpeed}
                legendVisibility={legendVisibility}
                isCompleted={completedIds.includes(filteredConversations[safeIndex].id)}
                onToggleComplete={() => toggleComplete(filteredConversations[safeIndex].id)}
                onRegisterReplay={(fn) => {
                  replayRef.current = fn;
                }}
              />
            )}

            {mode === 'drill' && (
              <DrillMode
                item={filteredDrills[safeIndex]}
                step={step}
                onStepChange={setStep}
                speed={speed}
                onSpeedChange={setSpeed}
                legendVisibility={legendVisibility}
                isCompleted={completedIds.includes(filteredDrills[safeIndex].id)}
                onToggleComplete={() => toggleComplete(filteredDrills[safeIndex].id)}
                onRegisterReplay={(fn) => {
                  replayRef.current = fn;
                }}
              />
            )}

            {/* Bottom Prev / Next Navigation */}
            <nav
              aria-label="前後の問題へ移動"
              className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-[#e5dbd0] bg-white/85 px-4 py-3 backdrop-blur-sm"
            >
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#dcd1c5] bg-white px-4 py-2 font-jp text-sm font-bold text-[#1f242b] hover:bg-[#f7f1ea]"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>前へ</span>
              </button>

              <button
                type="button"
                onClick={() => setIsListOpen(true)}
                className="cursor-pointer font-mono text-xs font-semibold tabular-nums text-[#55606e] hover:text-[#1f242b]"
              >
                {safeIndex + 1} / {activeList.length}（一覧を開く）
              </button>

              <button
                type="button"
                onClick={goNext}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1f242b] px-4 py-2 font-jp text-sm font-bold text-white hover:bg-[#313a45]"
              >
                <span>次へ</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          </>
        ) : (
          <div className="rounded-3xl border border-[#e5dbd0] bg-white/85 px-6 py-14 text-center font-jp text-sm text-[#55606e]">
            このレベルにはまだ教材がありません。別のレベルを選択してください。
          </div>
        )}
      </main>

      {/* Curriculum Drawer */}
      {isListOpen && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div
            className="absolute inset-0 bg-[#1f242b]/35 backdrop-blur-xs"
            onClick={() => setIsListOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="教材一覧"
            className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-[#e5dbd0] bg-[#fffdfa] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#ece3d9] px-5 py-4">
              <div>
                <h2 className="font-jp text-base font-bold text-[#1f242b]">
                  {MODE_TABS.find((t) => t.id === mode)?.label}
                </h2>
                <p className="font-mono text-xs tabular-nums text-[#5d6673]">
                  {levelFilter} · 完了 {completedInMode} / {activeList.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsListOpen(false)}
                aria-label="一覧を閉じる"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[#5d6673] hover:bg-[#f2ebe3] hover:text-[#1f242b]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-[#ece3d9] px-4 py-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#808a96]" />
                <input
                  type="text"
                  value={listQuery}
                  onChange={(e) => setListQuery(e.target.value)}
                  placeholder="キーワード・カテゴリで絞り込み"
                  className="w-full rounded-xl border border-[#dcd1c5] bg-white py-2 pr-3 pl-8 font-jp text-xs text-[#1f242b] placeholder:text-[#8c95a0] focus:border-[#e8537f] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              <div className="space-y-1.5">
                {activeList
                  .map((entry, idx) => ({ entry, idx }))
                  .filter(({ entry }) => {
                    const q = listQuery.trim().toLowerCase();
                    if (!q) return true;
                    const headline =
                      'title' in entry
                        ? entry.title
                        : 'focusPattern' in entry
                          ? entry.focusPattern
                          : entry.situation;
                    const preview = 'en' in entry ? entry.en : entry.keyTakeaway;
                    return (
                      entry.category.toLowerCase().includes(q) ||
                      entry.level.toLowerCase().includes(q) ||
                      headline.toLowerCase().includes(q) ||
                      preview.toLowerCase().includes(q)
                    );
                  })
                  .map(({ entry, idx }) => {
                  const selected = idx === safeIndex;
                  const done = completedIds.includes(entry.id);
                  const headline =
                    'title' in entry
                      ? entry.title
                      : 'focusPattern' in entry
                        ? entry.focusPattern
                        : entry.situation;
                  const preview = 'en' in entry ? entry.en : entry.keyTakeaway;

                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        setActiveIndex(idx);
                        setStep('english-only');
                        setIsListOpen(false);
                      }}
                      className={`w-full cursor-pointer rounded-2xl border px-3.5 py-3 text-left transition-all ${
                        selected
                          ? 'border-[#e8537f] bg-[#fff6f9]'
                          : 'border-[#ece3d9] bg-white hover:bg-[#faf6f2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold">
                          <span className="text-[#b52552]">{entry.level}</span>
                          <span className="text-[#a0a8b3]">·</span>
                          <span className="font-jp font-normal text-[#5d6673]">
                            {entry.category}
                          </span>
                        </div>
                        {done && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2e8e5a]" />
                        )}
                      </div>
                      <p className="mt-1 truncate font-jp text-sm font-bold text-[#1f242b]">
                        {idx + 1}. {headline}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#647080]">
                        {preview}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* JSON Extension Modal */}
      <JsonExtendModal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        customDataset={customDataset}
        onImport={handleImportDataset}
        onClear={handleClearDataset}
      />
    </div>
  );
}
