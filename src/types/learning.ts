export type Level = 'A2' | 'B1' | 'B2';
export type LevelFilter = 'A2' | 'B1' | 'B2' | 'Mix';
export type LearningMode = 'qa' | 'conversation' | 'drill';
export type TokenRole = 'content' | 'reduction' | 'linking';
export type StepMode = 'english-only' | 'hint' | 'translation';
export type PlaybackSpeed = 0.75 | 1;
export type ReplyTone = 'casual' | 'polite' | 'hedged';

export interface WordToken {
  text: string;
  role: TokenRole;
  gloss?: string;
  /** Phonetic/reduced sound cue shown in translation view, e.g. "də / 弱" or "lɪ-ɾə" */
  soundHint?: string;
  /** Consecutive tokens sharing the same linkGroup number are wrapped in one green linking box */
  linkGroup?: number;
  /** Label shown softly under a green linking group (placed on first token of the group) */
  linkSound?: string;
}

export interface AudioNote {
  label: string;
  kind: 'reduction' | 'linking' | 'phrasal' | 'nuance' | 'flapping';
  detail: string;
}

export interface ReplyOption {
  tone: ReplyTone;
  en: string;
  ja: string;
  tokens: WordToken[];
  nuance: string;
  whyNatural: string;
  isBestFit?: boolean;
}

export interface QAItem {
  id: string;
  level: Level;
  category: string;
  speaker: 'A' | 'B';
  situation: string;
  en: string;
  ja: string;
  tokens: WordToken[];
  questionIntent: string;
  replyOptions: ReplyOption[];
  audioNotes: AudioNote[];
}

export interface ConversationTurn {
  speaker: 'A' | 'B';
  roleLabel: string;
  en: string;
  ja: string;
  tokens: WordToken[];
  nuance?: string;
  audioNotes: AudioNote[];
}

export interface ConversationItem {
  id: string;
  level: Level;
  category: string;
  speaker: 'A/B';
  title: string;
  situation: string;
  keyTakeaway: string;
  turns: ConversationTurn[];
  audioNotes: AudioNote[];
}

export interface DrillItem {
  id: string;
  level: Level;
  category: string;
  speaker: 'A' | 'B';
  focusPattern: string;
  linkedForm: string;
  en: string;
  ja: string;
  tokens: WordToken[];
  audioNotes: AudioNote[];
  shadowTip: string;
}

export interface CustomDataset {
  qa?: QAItem[];
  conversations?: ConversationItem[];
  drills?: DrillItem[];
}

export interface LegendVisibility {
  content: boolean;
  reduction: boolean;
  linking: boolean;
}

export interface StudyProgress {
  completedIds: string[];
  levelFilter: LevelFilter;
  mode: LearningMode;
  speed: PlaybackSpeed;
}
