import { Volume2 } from 'lucide-react';
import type { AudioNote, LegendVisibility, StepMode, WordToken } from '../types/learning';

interface TokenSentenceCardProps {
  tokens: WordToken[];
  step: StepMode;
  ja: string;
  audioNotes?: AudioNote[];
  legendVisibility: LegendVisibility;
  isPlaying?: boolean;
  showRadar?: boolean;
  onPlay?: () => void;
  size?: 'lg' | 'md';
  hideFooterTranslation?: boolean;
}

interface TokenChunk {
  linkGroup?: number;
  linkSound?: string;
  items: WordToken[];
}

function groupTokens(tokens: WordToken[]): TokenChunk[] {
  const chunks: TokenChunk[] = [];
  for (const token of tokens) {
    const last = chunks[chunks.length - 1];
    if (
      token.linkGroup !== undefined &&
      last &&
      last.linkGroup === token.linkGroup
    ) {
      last.items.push(token);
      if (!last.linkSound && token.linkSound) {
        last.linkSound = token.linkSound;
      }
    } else {
      chunks.push({
        linkGroup: token.linkGroup,
        linkSound: token.linkSound,
        items: [token],
      });
    }
  }
  return chunks;
}

function getMaskWidth(text: string): number {
  const cleanLen = text.replace(/[^a-zA-Z0-9]/g, '').length;
  return Math.max(40, Math.min(118, cleanLen * 11 + 26));
}

const NOTE_BADGE_MAP: Record<AudioNote['kind'], { label: string; className: string }> = {
  reduction: { label: '弱形', className: 'bg-[#eef4ff] text-[#285399] border-[#cfe0fa]' },
  linking: { label: '連結', className: 'bg-[#eff8f2] text-[#1c6a40] border-[#c4e6d2]' },
  flapping: { label: '弾きT', className: 'bg-[#f4f0ff] text-[#5c3ea3] border-[#ddd2fb]' },
  phrasal: { label: '句動詞', className: 'bg-[#fff5f8] text-[#b52552] border-[#f7cfd9]' },
  nuance: { label: 'ニュアンス', className: 'bg-[#fdf6ea] text-[#8a5717] border-[#eddab6]' },
};

export function TokenSentenceCard({
  tokens,
  step,
  ja,
  audioNotes = [],
  legendVisibility,
  isPlaying = false,
  showRadar = false,
  onPlay,
  size = 'lg',
  hideFooterTranslation = false,
}: TokenSentenceCardProps) {
  const chunks = groupTokens(tokens);
  const isLarge = size === 'lg';

  const renderSingleToken = (token: WordToken, idx: number, inLinkGroup: boolean) => {
    const isContent = token.role === 'content';
    const isReduction = token.role === 'reduction';
    const isLinkingRole = token.role === 'linking';

    const showWord =
      step === 'translation' ||
      (step === 'hint' && isContent);

    const showGloss = step === 'translation' && Boolean(token.gloss);
    const showSoundCue =
      step === 'translation' &&
      (isReduction || isLinkingRole) &&
      Boolean(token.soundHint) &&
      !inLinkGroup;

    const dimmed =
      (isContent && !legendVisibility.content) ||
      (isReduction && !legendVisibility.reduction && !inLinkGroup) ||
      (isLinkingRole && !legendVisibility.linking && !inLinkGroup);

    const maskWidth = getMaskWidth(token.text);

    // Visual classes faithful to the reference video:
    // Content = cream card + pink border; Reduction = pale blue card + blue border
    let boxStyle = '';
    let textStyle = '';

    if (isContent) {
      boxStyle =
        'bg-[#fff9ec] border-2 border-[#e8537f] shadow-[0_3px_0_rgba(232,83,127,0.14)]';
      textStyle = 'font-bold text-[#1f242b]';
    } else if (isLinkingRole && !inLinkGroup) {
      boxStyle =
        'bg-[#eff8f2] border-2 border-[#2e8e5a] shadow-[0_3px_0_rgba(46,142,90,0.14)]';
      textStyle = 'font-semibold text-[#185936]';
    } else {
      boxStyle =
        'bg-[#eef4ff] border-[1.5px] border-[#7aa6e3] shadow-[0_2px_0_rgba(122,166,227,0.16)]';
      textStyle = 'font-medium text-[#2b589d]';
    }

    const sizeClass = isLarge
      ? isContent
        ? 'min-h-[48px] px-3.5 py-2 text-[22px] sm:text-[25px]'
        : 'min-h-[42px] px-2.5 py-1.5 text-[18px] sm:text-[20px]'
      : isContent
        ? 'min-h-[38px] px-2.5 py-1 text-[16px] sm:text-[18px]'
        : 'min-h-[34px] px-2 py-0.5 text-[14px] sm:text-[15px]';

    return (
      <div
        key={`${token.text}-${idx}`}
        className={`flex flex-col items-center justify-end transition-opacity duration-200 ${
          dimmed ? 'opacity-28' : 'opacity-100'
        }`}
      >
        {/* Short Japanese gloss above stressed content words */}
        <div className={isLarge ? 'mb-1 min-h-[18px]' : 'mb-0.5 min-h-[15px]'}>
          {showGloss ? (
            <span className="animate-card-reveal block whitespace-nowrap font-jp text-[11px] font-bold tracking-tight text-[#b52552] sm:text-[12px]">
              {token.gloss}
            </span>
          ) : step === 'hint' && isContent ? (
            <span className="block h-1.5 w-1.5 rounded-full bg-[#e8537f]/65" aria-hidden="true" />
          ) : null}
        </div>

        {/* Word Box */}
        <div
          style={!showWord ? { minWidth: `${isLarge ? maskWidth : Math.round(maskWidth * 0.78)}px` } : undefined}
          className={`flex items-center justify-center rounded-[10px] leading-none tracking-[-0.015em] transition-all duration-200 ${boxStyle} ${sizeClass} ${
            showWord ? 'animate-card-reveal' : 'opacity-90'
          }`}
        >
          {showWord ? (
            <span className={textStyle}>{token.text}</span>
          ) : (
            <span
              className={`font-sans font-bold ${
                isContent ? 'text-[#e8537f]' : 'text-[#6c95d6]'
              }`}
              aria-label="非表示の単語"
            >
              ?
            </span>
          )}
        </div>

        {/* Subtle phonetic reduction hint beneath weak word */}
        <div className={isLarge ? 'mt-1 min-h-[16px]' : 'mt-0.5 min-h-[13px]'}>
          {showSoundCue && (
            <span className="animate-card-reveal block whitespace-nowrap font-mono text-[10px] font-medium text-[#3b66a8]">
              /{token.soundHint}/
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#e5dbd0] bg-white/88 px-5 py-6 shadow-[0_10px_32px_rgba(68,52,38,0.06)] backdrop-blur-sm sm:px-7 sm:py-7">
      {/* Subtle concentric radar pulse when audio-only mode is active */}
      {(showRadar || (step === 'english-only' && isPlaying)) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div className="relative h-44 w-44">
            <span className="animate-radar-1 absolute inset-0 rounded-full border border-[#e8537f]/35 bg-[#e8537f]/[0.03]" />
            <span className="animate-radar-2 absolute inset-0 rounded-full border border-[#7aa6e3]/40 bg-[#7aa6e3]/[0.03]" />
            <span className="animate-radar-3 absolute inset-0 rounded-full border border-[#2e8e5a]/30 bg-[#2e8e5a]/[0.02]" />
          </div>
        </div>
      )}

      {/* Optional centered audio trigger hint in Step 1 (English-only) */}
      {step === 'english-only' && isLarge && (
        <div className="relative z-10 mb-5 flex flex-col items-center justify-center text-center">
          <button
            type="button"
            onClick={onPlay}
            className={`group inline-flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8537f] ${
              isPlaying
                ? 'border-[#e8537f] bg-[#e8537f] text-white shadow-[0_6px_22px_rgba(232,83,127,0.34)]'
                : 'border-[#e8537f]/65 bg-white text-[#e8537f] shadow-[0_6px_18px_rgba(232,83,127,0.16)] hover:scale-[1.04] hover:border-[#e8537f] hover:bg-[#fff5f8]'
            }`}
            aria-label="音声を再生"
          >
            {isPlaying ? (
              <span className="flex h-6 items-end gap-1" aria-hidden="true">
                <span className="animate-eq-bar h-5 w-1 rounded-full bg-white" />
                <span className="animate-eq-bar h-3.5 w-1 rounded-full bg-white [animation-delay:0.18s]" />
                <span className="animate-eq-bar h-6 w-1 rounded-full bg-white [animation-delay:0.32s]" />
              </span>
            ) : (
              <Volume2 className="h-7 w-7" />
            )}
          </button>
          <p className="mt-2.5 font-jp text-xs font-medium text-[#5d6673]">
            {isPlaying
              ? '音の強弱とつながりを意識して聴いてみましょう'
              : 'まずは耳だけで聴き、次に「ヒント」で確認しましょう'}
          </p>
        </div>
      )}

      {/* Token Row with Green Linking Group Wrappers */}
      <div className="relative z-10 flex flex-wrap items-end justify-center gap-x-2 gap-y-4 sm:gap-x-2.5">
        {chunks.map((chunk, chunkIdx) => {
          const isGrouped = chunk.linkGroup !== undefined && chunk.items.length > 1;
          const showGreenBox = isGrouped && step !== 'english-only' && legendVisibility.linking;

          if (!isGrouped) {
            return renderSingleToken(chunk.items[0], chunkIdx, false);
          }

          return (
            <div
              key={`chunk-${chunk.linkGroup}-${chunkIdx}`}
              className="flex flex-col items-center"
            >
              <div
                className={`relative flex items-end gap-1 rounded-[14px] px-1.5 pt-1 pb-0.5 transition-all duration-200 sm:gap-1.5 sm:px-2 ${
                  showGreenBox
                    ? 'border-2 border-[#2e8e5a] bg-[#eff8f2]/75 shadow-[0_3px_10px_rgba(46,142,90,0.08)]'
                    : 'border-2 border-transparent'
                }`}
              >
                {chunk.items.map((tok, i) => renderSingleToken(tok, i, showGreenBox))}
              </div>
              {showGreenBox && step === 'translation' && chunk.linkSound && (
                <span className="animate-card-reveal mt-1 font-mono text-[11px] font-semibold tracking-tight text-[#1c6a40]">
                  ↔ {chunk.linkSound}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Curved intonation / rhythm line echoing the video visual */}
      <div aria-hidden="true" className="relative z-10 mx-auto mt-3 max-w-2xl">
        <svg viewBox="0 0 640 22" className="h-5 w-full overflow-visible" fill="none">
          <path
            d="M 18 14 Q 160 2, 320 14 T 622 14"
            stroke="#e8537f"
            strokeWidth="1.6"
            strokeOpacity={step === 'english-only' ? '0.28' : '0.52'}
            strokeDasharray="4 6"
          />
          {step !== 'english-only' && (
            <>
              <circle cx="96" cy="9" r="3.5" fill="#e8537f" fillOpacity={isPlaying ? '0.95' : '0.65'} />
              <circle cx="320" cy="14" r="4" fill="#e8537f" fillOpacity={isPlaying ? '1' : '0.78'} />
              <circle cx="536" cy="17" r="3.5" fill="#e8537f" fillOpacity={isPlaying ? '0.95' : '0.65'} />
            </>
          )}
        </svg>
      </div>

      {/* Japanese Translation & Sound Notes (shown in Step 3) */}
      {step === 'translation' && !hideFooterTranslation && (
        <div className="animate-card-reveal relative z-10 mt-4 border-t border-[#efe7dd] pt-4">
          <p className="text-center font-jp text-[16px] font-bold leading-relaxed text-[#1f242b] sm:text-[18px]">
            {ja}
          </p>

          {audioNotes.length > 0 && (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {audioNotes.map((note, idx) => {
                const badge = NOTE_BADGE_MAP[note.kind];
                return (
                  <div
                    key={`${note.label}-${idx}`}
                    className="rounded-xl border border-[#ece3d9] bg-[#fcfaf7] px-3.5 py-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md border px-1.5 py-0.5 font-jp text-[10px] font-bold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#1f242b]">
                        {note.label}
                      </span>
                    </div>
                    <p className="mt-1 font-jp text-xs leading-relaxed text-[#525c6a]">
                      {note.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
