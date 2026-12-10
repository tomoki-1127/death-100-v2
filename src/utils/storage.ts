import {
  DEFAULT_SETTINGS,
  FakeoutFrequency,
  GameSettings,
  MAX_CUSTOM_TARGET,
  MIN_CUSTOM_TARGET,
} from '../types/game';

const STORAGE_KEY = 'death100_v2_settings';

function isValidFrequency(value: unknown): value is FakeoutFrequency {
  return value === 'low' || value === 'medium' || value === 'high';
}

export function clampTargetCount(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SETTINGS.targetCount;
  const rounded = Math.round(value);
  return Math.max(MIN_CUSTOM_TARGET, Math.min(MAX_CUSTOM_TARGET, rounded));
}

export function loadSettings(): GameSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_SETTINGS;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      targetCount:
        typeof parsed.targetCount === 'number'
          ? clampTargetCount(parsed.targetCount)
          : DEFAULT_SETTINGS.targetCount,
      vibrationEnabled:
        typeof parsed.vibrationEnabled === 'boolean'
          ? parsed.vibrationEnabled
          : DEFAULT_SETTINGS.vibrationEnabled,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_SETTINGS.soundEnabled,
      flashEnabled:
        typeof parsed.flashEnabled === 'boolean'
          ? parsed.flashEnabled
          : DEFAULT_SETTINGS.flashEnabled,
      shakeEnabled:
        typeof parsed.shakeEnabled === 'boolean'
          ? parsed.shakeEnabled
          : DEFAULT_SETTINGS.shakeEnabled,
      fakeoutEnabled:
        typeof parsed.fakeoutEnabled === 'boolean'
          ? parsed.fakeoutEnabled
          : DEFAULT_SETTINGS.fakeoutEnabled,
      fakeoutFrequency: isValidFrequency(parsed.fakeoutFrequency)
        ? parsed.fakeoutFrequency
        : DEFAULT_SETTINGS.fakeoutFrequency,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or Safari private browsing errors gracefully.
  }
}
