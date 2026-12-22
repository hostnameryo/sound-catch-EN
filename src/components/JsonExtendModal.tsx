import { useState } from 'react';
import { Copy, Check, Plus, Trash2, X } from 'lucide-react';
import type { CustomDataset } from '../types/learning';

interface JsonExtendModalProps {
  isOpen: boolean;
  onClose: () => void;
  customDataset: CustomDataset;
  onImport: (dataset: CustomDataset) => void;
  onClear: () => void;
}

const SAMPLE_JSON = `{
  "qa": [
    {
      "id": "qa-custom-01",
      "level": "B1",
      "category": "日常・カスタム",
      "speaker": "A",
      "situation": "カスタム追加のテスト問題",
      "en": "How about we call it a day?",
      "ja": "今日はそろそろ終わりにしない？",
      "questionIntent": "切り上げの気軽な提案。call it a day は「今日の作業を終える」。",
      "tokens": [
        { "text": "How", "role": "content", "gloss": "どう" },
        { "text": "about", "role": "reduction", "soundHint": "əbaʊt" },
        { "text": "we", "role": "reduction", "soundHint": "wi" },
        { "text": "call", "role": "content", "gloss": "呼ぶ", "linkGroup": 1 },
        { "text": "it", "role": "reduction", "soundHint": "ɪ", "linkGroup": 1 },
        { "text": "a", "role": "reduction", "soundHint": "ə", "linkGroup": 1, "linkSound": "kɔː-lɪ-ɾə" },
        { "text": "day?", "role": "content", "gloss": "一日の終わり" }
      ],
      "replyOptions": [
        {
          "tone": "casual",
          "en": "Sounds good to me! I'm beat.",
          "ja": "いいね！もうヘトヘトだよ。",
          "isBestFit": true,
          "tokens": [
            { "text": "Sounds", "role": "content", "gloss": "聞こえる" },
            { "text": "good", "role": "content", "gloss": "いい" },
            { "text": "to", "role": "reduction", "soundHint": "də" },
            { "text": "me!", "role": "reduction", "soundHint": "mi" },
            { "text": "I'm", "role": "reduction", "soundHint": "am" },
            { "text": "beat.", "role": "content", "gloss": "ヘトヘト" }
          ],
          "nuance": "気軽な賛成。",
          "whyNatural": "beat は「疲れ切った」の定番アメリカ英語。"
        },
        {
          "tone": "polite",
          "en": "Yes, let's pick this back up tomorrow morning.",
          "ja": "はい、続きは明日の朝にしましょう。",
          "tokens": [
            { "text": "Yes,", "role": "content", "gloss": "はい" },
            { "text": "let's", "role": "reduction", "soundHint": "lets" },
            { "text": "pick", "role": "content", "gloss": "再開する" },
            { "text": "this", "role": "reduction", "soundHint": "ðɪs" },
            { "text": "back", "role": "content", "gloss": "戻す" },
            { "text": "up", "role": "linking" },
            { "text": "tomorrow", "role": "content", "gloss": "明日" },
            { "text": "morning.", "role": "content", "gloss": "朝" }
          ],
          "nuance": "職場での前向きな区切り方。",
          "whyNatural": "pick ~ back up でスムーズに再開予定を示せる。"
        },
        {
          "tone": "hedged",
          "en": "Give me ten more minutes to wrap up this slide.",
          "ja": "このスライド仕上げるからあと10分だけ待って。",
          "tokens": [
            { "text": "Give", "role": "content", "gloss": "くれて" },
            { "text": "me", "role": "reduction", "soundHint": "mi" },
            { "text": "ten", "role": "content", "gloss": "10" },
            { "text": "more", "role": "content", "gloss": "あと" },
            { "text": "minutes", "role": "content", "gloss": "分" },
            { "text": "to", "role": "reduction", "soundHint": "də" },
            { "text": "wrap", "role": "content", "gloss": "終える" },
            { "text": "up", "role": "linking" },
            { "text": "this", "role": "reduction", "soundHint": "ðɪs" },
            { "text": "slide.", "role": "content", "gloss": "スライド" }
          ],
          "nuance": "少しだけ残りたいとき。",
          "whyNatural": "時間の目安を添えることで相手を待たせにくい。"
        }
      ],
      "audioNotes": [
        { "label": "call it a → kɔː-lɪ-ɾə", "kind": "flapping", "detail": "3語がつながり「コーリラ」のように聞こえる。" }
      ]
    }
  ]
}`;

export function JsonExtendModal({
  isOpen,
  onClose,
  customDataset,
  onImport,
  onClear,
}: JsonExtendModalProps) {
  const [text, setText] = useState(SAMPLE_JSON);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const customCount =
    (customDataset.qa?.length ?? 0) +
    (customDataset.conversations?.length ?? 0) +
    (customDataset.drills?.length ?? 0);

  const handleCopySample = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_JSON);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleImport = () => {
    setError(null);
    setStatusMessage(null);
    try {
      const parsed = JSON.parse(text) as CustomDataset;
      if (typeof parsed !== 'object' || parsed === null) {
        setError('JSONオブジェクト形式で入力してください。');
        return;
      }

      const addedQa = Array.isArray(parsed.qa) ? parsed.qa : [];
      const addedConv = Array.isArray(parsed.conversations) ? parsed.conversations : [];
      const addedDrills = Array.isArray(parsed.drills) ? parsed.drills : [];

      if (addedQa.length + addedConv.length + addedDrills.length === 0) {
        setError('qa / conversations / drills のいずれかの配列に1件以上含めてください。');
        return;
      }

      const merged: CustomDataset = {
        qa: [...(customDataset.qa ?? []), ...addedQa],
        conversations: [...(customDataset.conversations ?? []), ...addedConv],
        drills: [...(customDataset.drills ?? []), ...addedDrills],
      };

      onImport(merged);
      setStatusMessage(
        `追加しました（Q&A +${addedQa.length} / 会話 +${addedConv.length} / ドリル +${addedDrills.length}）`
      );
    } catch {
      setError('JSONの形式が正しくありません。カンマや引用符を確認してください。');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f242b]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="JSON教材データを追加"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#e5dbd0] bg-[#fffdfa] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#ece3d9] px-6 py-4">
          <div>
            <h2 className="font-jp text-lg font-bold text-[#1f242b]">
              JSON教材データの追加・拡張
            </h2>
            <p className="font-jp text-xs text-[#5d6673]">
              ブラウザ内に保存され、内蔵データと一緒に学習できます（現在の追加数：{customCount}件）
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[#5d6673] hover:bg-[#f2ebe3] hover:text-[#1f242b]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-[#55606e]">
              schema: qa / conversations / drills
            </span>
            <button
              type="button"
              onClick={handleCopySample}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#ded4c8] bg-white px-2.5 py-1 font-jp text-xs font-bold text-[#1f242b] hover:bg-[#faf4ee]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#2e8e5a]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'コピー済み' : 'サンプルをコピー'}</span>
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={14}
            spellCheck={false}
            className="w-full rounded-2xl border border-[#dcd1c5] bg-white p-3.5 font-mono text-xs leading-relaxed text-[#1f242b] focus:border-[#e8537f] focus:outline-none"
          />

          {error && (
            <p className="mt-2 font-jp text-xs font-bold text-[#c42e5c]">{error}</p>
          )}
          {statusMessage && (
            <p className="mt-2 font-jp text-xs font-bold text-[#1c6a40]">{statusMessage}</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ece3d9] bg-[#faf6f2] px-6 py-3.5">
          {customCount > 0 ? (
            <button
              type="button"
              onClick={() => {
                onClear();
                setStatusMessage('追加データをリセットしました。');
              }}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#e7c5ce] bg-white px-3.5 py-1.5 font-jp text-xs font-bold text-[#b52552] hover:bg-[#fff5f8]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>追加データを削除</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] cursor-pointer rounded-xl px-4 py-1.5 font-jp text-xs font-bold text-[#55606e] hover:bg-[#ede4da]"
            >
              閉じる
            </button>
            <button
              type="button"
              onClick={handleImport}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#1f242b] px-4 py-1.5 font-jp text-xs font-bold text-white hover:bg-[#343d48]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>データを追加</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
