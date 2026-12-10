export type FakeoutFrequency = 'low' | 'medium' | 'high';

export type FakeoutLabel = 'WARNING' | 'DANGER';

export type DefeatEffectType =
  | 'EXPLOSION'
  | 'ALARM'
  | 'HEART ATTACK'
  | 'SCREAM'
  | 'DEATH';

export interface GameSettings {
  targetCount: number;
  vibrationEnabled: boolean;
  soundEnabled: boolean;
  flashEnabled: boolean;
  shakeEnabled: boolean;
  fakeoutEnabled: boolean;
  fakeoutFrequency: FakeoutFrequency;
}

export const PRESET_TARGETS = [50, 75, 100, 150, 200] as const;

export const DEFAULT_SETTINGS: GameSettings = {
  targetCount: 100,
  vibrationEnabled: true,
  soundEnabled: true,
  flashEnabled: true,
  shakeEnabled: true,
  fakeoutEnabled: true,
  fakeoutFrequency: 'medium',
};

export const DEFEAT_EFFECTS: readonly DefeatEffectType[] = [
  'EXPLOSION',
  'ALARM',
  'HEART ATTACK',
  'SCREAM',
  'DEATH',
];

export const VISIBLE_COUNT_LIMIT = 30;
export const MIN_CUSTOM_TARGET = 10;
export const MAX_CUSTOM_TARGET = 9999;
