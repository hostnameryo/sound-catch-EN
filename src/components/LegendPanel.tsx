import type { LegendVisibility } from '../types/learning';

interface LegendPanelProps {
  visibility: LegendVisibility;
  onToggle: (role: keyof LegendVisibility) => void;
  compact?: boolean;
}

export function LegendPanel({ visibility, onToggle, compact = false }: LegendPanelProps) {
  const items: Array<{
    key: keyof LegendVisibility;
    title: string;
    subtitle: string;
    swatchClass: string;
    activeRing: string;
    labelClass: string;
  }> = [
    {
      key: 'content',
      title: 'はっきり聞こえる',
      subtitle: '内容語（強勢）',
      swatchClass: 'bg-[#fff9ec] border-2 border-[#e8537f]',
      activeRing: 'border-[#e8537f]/45 bg-white',
      labelClass: 'text-[#b52552]',
    },
    {
      key: 'reduction',
      title: '弱く聞こえる',
      subtitle: 'リダクション',
      swatchClass: 'bg-[#eef4ff] border-[1.5px] border-[#7aa6e3]',
      activeRing: 'border-[#7aa6e3]/55 bg-white',
      labelClass: 'text-[#285399]',
    },
    {
      key: 'linking',
      title: 'つながって聞こえる',
      subtitle: 'リンキング',
      swatchClass: 'bg-[#eff8f2] border-2 border-[#2e8e5a]',
      activeRing: 'border-[#2e8e5a]/50 bg-white',
      labelClass: 'text-[#1c6a40]',
    },
  ];

  return (
    <div
      className={
        compact
          ? 'flex flex-wrap items-center gap-2'
          : 'flex flex-wrap items-center gap-2 rounded-2xl border border-[#e5dbd0] bg-white/85 px-3 py-2 backdrop-blur-sm'
      }
      role="group"
      aria-label="音声変化の色分けフィルター"
    >
      {items.map((item) => {
        const active = visibility[item.key];
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onToggle(item.key)}
            aria-pressed={active}
            title={`${item.title}（${item.subtitle}）を${active ? '薄くする' : '強調する'}`}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border px-2.5 py-1 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f242b] ${
              active
                ? `${item.activeRing} opacity-100 shadow-[0_1px_2px_rgba(31,36,43,0.04)]`
                : 'border-[#e5dbd0] bg-[#faf6f2]/70 opacity-45 hover:opacity-75'
            }`}
          >
            <span className={`h-4 w-5 shrink-0 rounded-[4px] ${item.swatchClass}`} />
            <span className="flex flex-col leading-tight">
              <span className={`font-jp text-[11px] font-bold ${item.labelClass}`}>
                {item.title}
              </span>
              {!compact && (
                <span className="font-jp text-[10px] text-[#667080]">{item.subtitle}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
