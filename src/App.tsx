import {useCallback, useEffect, useRef, useState} from 'react';
import {EyeOff, RotateCcw, Settings, Volume2, VolumeX} from 'lucide-react';
import {DefeatOverlay} from './components/DefeatOverlay';
import {FakeoutOverlay} from './components/FakeoutOverlay';
import {SettingsModal} from './components/SettingsModal';
import {TapButton} from './components/TapButton';
import {
  DEFEAT_EFFECTS,
  DefeatEffectType,
  FakeoutFrequency,
  FakeoutLabel,
  GameSettings,
  VISIBLE_COUNT_LIMIT,
} from './types/game';
import {soundEngine} from './utils/audio';
import {
  triggerDefeatVibration,
  triggerFakeoutVibration,
  triggerTapVibration,
} from './utils/haptics';
import {loadSettings, saveSettings} from './utils/storage';

const FAKEOUT_CHANCE: Record<FakeoutFrequency, number> = {
  low: 0.04,
  medium: 0.1,
  high: 0.22,
};

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [tapCount, setTapCount] = useState(0);
  const [isDead, setIsDead] = useState(false);
  const [defeatEffect, setDefeatEffect] = useState<DefeatEffectType>('DEATH');

  const [fakeoutActive, setFakeoutActive] = useState(false);
  const [fakeoutLabel, setFakeoutLabel] = useState<FakeoutLabel>('WARNING');
  const [shakeMode, setShakeMode] = useState<'none' | 'warning' | 'defeat'>(
    'none',
  );
  const [shakeKey, setShakeKey] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Authoritative synchronous refs so rapid multi-taps never lose or duplicate counts
  const tapCountRef = useRef(0);
  const isDeadRef = useRef(false);
  const lastFakeoutTapRef = useRef(-10);
  const fakeoutTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    return () => {
      if (fakeoutTimerRef.current) window.clearTimeout(fakeoutTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const triggerShake = useCallback(
    (mode: 'warning' | 'defeat') => {
      if (!settings.shakeEnabled) return;
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      setShakeMode(mode);
      setShakeKey((k) => k + 1);
      shakeTimerRef.current = window.setTimeout(
        () => {
          setShakeMode('none');
        },
        mode === 'defeat' ? 700 : 380,
      );
    },
    [settings.shakeEnabled],
  );

  const handleRestart = useCallback(() => {
    if (fakeoutTimerRef.current) {
      window.clearTimeout(fakeoutTimerRef.current);
      fakeoutTimerRef.current = null;
    }
    if (shakeTimerRef.current) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    tapCountRef.current = 0;
    isDeadRef.current = false;
    lastFakeoutTapRef.current = -10;
    setTapCount(0);
    setIsDead(false);
    setFakeoutActive(false);
    setShakeMode('none');
  }, []);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    if (next.targetCount <= tapCountRef.current && !isDeadRef.current) {
      tapCountRef.current = 0;
      lastFakeoutTapRef.current = -10;
      setTapCount(0);
      setFakeoutActive(false);
    }
  }, []);

  const handleTap = useCallback(() => {
    if (isDeadRef.current || settingsOpen) return;

    // Unlock Web Audio synchronously within user gesture (critical for iOS Safari)
    soundEngine.unlock();

    const nextCount = tapCountRef.current + 1;
    tapCountRef.current = nextCount;
    setTapCount(nextCount);

    // Check defeat condition
    if (nextCount >= settings.targetCount) {
      isDeadRef.current = true;
      setFakeoutActive(false);
      if (fakeoutTimerRef.current) {
        window.clearTimeout(fakeoutTimerRef.current);
        fakeoutTimerRef.current = null;
      }

      const chosenEffect =
        DEFEAT_EFFECTS[Math.floor(Math.random() * DEFEAT_EFFECTS.length)];
      setDefeatEffect(chosenEffect);
      setIsDead(true);

      triggerDefeatVibration(settings.vibrationEnabled);
      soundEngine.playDefeat(settings.soundEnabled, chosenEffect);
      triggerShake('defeat');
      return;
    }

    // Normal tap feedback
    triggerTapVibration(settings.vibrationEnabled);
    soundEngine.playTap(settings.soundEnabled, nextCount);

    // Fakeout warning check (never ends the game)
    const eligibleForFakeout =
      settings.fakeoutEnabled &&
      nextCount >= 4 &&
      nextCount - lastFakeoutTapRef.current >= 3;

    if (eligibleForFakeout) {
      const chance = FAKEOUT_CHANCE[settings.fakeoutFrequency];
      if (Math.random() < chance) {
        lastFakeoutTapRef.current = nextCount;
        const label: FakeoutLabel =
          Math.random() < 0.5 ? 'WARNING' : 'DANGER';
        setFakeoutLabel(label);
        setFakeoutActive(true);

        triggerFakeoutVibration(settings.vibrationEnabled);
        soundEngine.playFakeoutWarning(settings.soundEnabled);
        triggerShake('warning');

        if (fakeoutTimerRef.current) {
          window.clearTimeout(fakeoutTimerRef.current);
        }
        fakeoutTimerRef.current = window.setTimeout(() => {
          setFakeoutActive(false);
        }, 720);
      }
    }
  }, [settings, settingsOpen, triggerShake]);

  const isCountHidden = tapCount > VISIBLE_COUNT_LIMIT;

  return (
    <div
      key={shakeMode !== 'none' ? `shake-${shakeKey}` : 'steady'}
      className={`relative min-h-[100dvh] w-full bg-[#060608] text-zinc-100 flex flex-col justify-between overflow-hidden select-none ${
        shakeMode === 'defeat'
          ? 'animate-shake-intense'
          : shakeMode === 'warning'
            ? 'animate-shake-warning'
            : ''
      }`}
    >
      {/* Ambient radial lighting */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 transition-opacity duration-500 ${
          isCountHidden
            ? 'bg-[radial-gradient(circle_at_50%_58%,rgba(185,28,28,0.20)_0%,rgba(6,6,8,0)_62%)]'
            : 'bg-[radial-gradient(circle_at_50%_58%,rgba(185,28,28,0.11)_0%,rgba(6,6,8,0)_60%)]'
        }`}
      />

      {/* Top Navigation / Header Bar */}
      <header className="relative z-20 w-full max-w-2xl mx-auto px-5 pt-safe pb-2 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.08em] text-white leading-none whitespace-nowrap">
            DEATH <span className="text-red-600">100</span>
          </h1>
          <p className="text-[11px] font-medium tracking-[0.18em] text-zinc-400 mt-1 whitespace-nowrap">
            DON’T BE THE 100TH.
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() =>
              handleUpdateSettings({
                ...settings,
                soundEnabled: !settings.soundEnabled,
              })
            }
            aria-label={settings.soundEnabled ? '音声をミュート' : '音声をオン'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5 text-red-500" />
            )}
          </button>

          {tapCount > 0 && !isDead && (
            <button
              type="button"
              onClick={handleRestart}
              aria-label="ゲームをリセット"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="設定を開く"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-zinc-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Arena */}
      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-6 flex flex-col items-center justify-center gap-8 sm:gap-10 py-4">
        {/* Counter Display Zone */}
        <section
          aria-live="polite"
          className="w-full flex flex-col items-center text-center"
        >
          <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-zinc-400 mb-2">
            <span>現在カウント</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              敗北ライン {settings.targetCount}
            </span>
          </div>

          <div className="h-20 sm:h-24 flex items-center justify-center">
            {isCountHidden ? (
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex items-center gap-2.5 text-red-500">
                  <EyeOff className="w-6 h-6 sm:w-7 sm:h-7" />
                  <span className="font-mono-tabular text-5xl sm:text-6xl font-bold tracking-[0.16em]">
                    ???
                  </span>
                </div>
                <p className="text-xs font-medium text-red-400/90">
                  31回目以降 · カウント非表示
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1">
                <span className="font-mono-tabular text-6xl sm:text-7xl font-bold tracking-tight text-white">
                  {tapCount}
                </span>
                <p className="text-xs text-zinc-500">
                  {tapCount === 0
                    ? 'タップしてゲーム開始'
                    : `${VISIBLE_COUNT_LIMIT}回目まで表示中`}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Giant Central TAP Button */}
        <TapButton
          disabled={isDead || settingsOpen}
          isDangerFlash={fakeoutActive}
          onTap={handleTap}
        />
      </main>

      {/* Quiet Footer Rule Line */}
      <footer className="relative z-20 w-full max-w-2xl mx-auto px-5 pb-safe pt-2 text-center">
        <p className="text-xs text-zinc-500 tracking-wide">
          何回でも連続タップ可能 · {settings.targetCount}回目を押した人が敗北
        </p>
      </footer>

      {/* Fakeout Warning Overlay (non-blocking) */}
      <FakeoutOverlay
        active={fakeoutActive && !isDead}
        label={fakeoutLabel}
        flashEnabled={settings.flashEnabled}
      />

      {/* Defeat Overlay */}
      {isDead && (
        <DefeatOverlay
          effect={defeatEffect}
          finalTapCount={tapCount}
          targetCount={settings.targetCount}
          flashEnabled={settings.flashEnabled}
          onRestart={handleRestart}
        />
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        settings={settings}
        currentTapCount={tapCount}
        onUpdateSettings={handleUpdateSettings}
        onResetGame={handleRestart}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
