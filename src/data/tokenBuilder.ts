import type { AudioNote, ReplyOption, ReplyTone, WordToken } from '../types/learning';

/** Strongly stressed content word (pink card) */
export function c(text: string, gloss?: string): WordToken {
  return gloss ? { text, role: 'content', gloss } : { text, role: 'content' };
}

/** Weak/reduced function word (blue card) */
export function r(text: string, soundHint?: string): WordToken {
  return soundHint ? { text, role: 'reduction', soundHint } : { text, role: 'reduction' };
}

/** Linking word (green emphasis) */
export function l(text: string, gloss?: string): WordToken {
  return gloss ? { text, role: 'linking', gloss } : { text, role: 'linking' };
}

/** Wrap consecutive tokens into one green linking group box */
export function g(groupId: number, linkSound: string, ...tokens: WordToken[]): WordToken[] {
  return tokens.map((tok, i) => ({
    ...tok,
    linkGroup: groupId,
    ...(i === 0 && linkSound ? { linkSound } : {}),
  }));
}

/** Helper to flatten mixed tokens and link-group arrays */
export function t(...parts: Array<WordToken | WordToken[]>): WordToken[] {
  return parts.flat();
}

/** Compact ReplyOption builder */
export function opt(
  tone: ReplyTone,
  en: string,
  ja: string,
  tokens: WordToken[],
  nuance: string,
  whyNatural: string,
  isBestFit?: boolean
): ReplyOption {
  return {
    tone,
    en,
    ja,
    tokens,
    nuance,
    whyNatural,
    ...(isBestFit ? { isBestFit: true } : {}),
  };
}

/** Compact AudioNote builder */
export function note(label: string, kind: AudioNote['kind'], detail: string): AudioNote {
  return { label, kind, detail };
}
