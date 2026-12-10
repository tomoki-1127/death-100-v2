import {useState} from 'react';
import {RotateCcw, X} from 'lucide-react';
import {
  FakeoutFrequency,
  GameSettings,
  MAX_CUSTOM_TARGET,
  MIN_CUSTOM_TARGET,
  PRESET_TARGETS,
} from '../types/game';
import {canVibrate} from '../utils/haptics';
import {clampTargetCount} from '../utils/storage';

interface SettingsModalProps {
  isOpen: boolean;
  settings: GameSettings;
  currentTapCount: number;
  onUpdateSettings: (next: GameSettings) => void;
  onResetGame: () => void;
  onClose: () => void;
}

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleRow({label, description, checked, onChange}: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-white/8 last:border-b-0">
      <div className="min-w-0">
        <p className="text-sm font-medium text-zinc-100">{label}</p>
        {description && (
          <p className="text-xs text-zinc-400 mt-0.5">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
          checked
            ? 'bg-red-600 border-red-500'
            : 'bg-zinc-800 border-zinc-700'
        }`}
      >
        <span
          className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-150 ${
            checked ? 'translate-x-7' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

const FREQUENCY_OPTIONS: {value: FakeoutFrequency; label: string}[] = [
  {value: 'low', label: '低'},
  {value: 'medium', label: '中'},
  {value: 'high', label: '高'},
];

export function SettingsModal({
  isOpen,
  settings,
  currentTapCount,
  onUpdateSettings,
  onResetGame,
  onClose,
}: SettingsModalProps) {
  const isPreset = (PRESET_TARGETS as readonly number[]).includes(
    settings.targetCount,
  );
  const [customMode, setCustomMode] = useState(!isPreset);
  const [customInput, setCustomInput] = useState(String(settings.targetCount));
  const vibrationSupported = canVibrate();

  if (!isOpen) return null;

  const handleSelectPreset = (preset: number) => {
    setCustomMode(false);
    setCustomInput(String(preset));
    onUpdateSettings({...settings, targetCount: preset});
  };

  const handleEnableCustom = () => {
    setCustomMode(true);
    setCustomInput(String(settings.targetCount));
  };

  const handleCustomInputChange = (raw: string) => {
    const digitsOnly = raw.replace(/[^0-9]/g, '');
    setCustomInput(digitsOnly);
    if (digitsOnly.length > 0) {
      const num = parseInt(digitsOnly, 10);
      if (!Number.isNaN(num) && num >= MIN_CUSTOM_TARGET) {
        onUpdateSettings({
          ...settings,
          targetCount: clampTargetCount(num),
        });
      }
    }
  };

  const handleCustomInputBlur = () => {
    const num = parseInt(customInput, 10);
    const clamped = clampTargetCount(Number.isNaN(num) ? 100 : num);
    setCustomInput(String(clamped));
    onUpdateSettings({...settings, targetCount: clamped});
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
    >
      {/* Backdrop click closes modal */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0"
      />

      <div className="relative z-10 w-full sm:max-w-md max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#111115] border border-white/10 shadow-2xl overflow-hidden">
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <span className="w-10 h-1.5 rounded-full bg-zinc-700" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <h2 id="settings-title" className="text-lg font-bold text-white">
            ゲーム設定
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="設定を閉じる"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Defeat count selector */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-zinc-200">
                敗北回数（目標タップ数）
              </h3>
              <span className="font-mono-tabular text-xs text-red-400">
                現在: {settings.targetCount}回
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {PRESET_TARGETS.map((preset) => {
                const active = !customMode && settings.targetCount === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`min-h-[44px] rounded-xl font-mono-tabular text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-red-600 text-white border-red-500 shadow-[0_0_20px_rgba(220,38,38,0.3)]'
                        : 'bg-zinc-900 text-zinc-300 border-white/8 hover:border-white/20'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleEnableCustom}
                className={`min-h-[44px] rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                  customMode
                    ? 'bg-red-600 text-white border-red-500 shadow-[0_0_20px_rgba(220,38,38,0.3)]'
                    : 'bg-zinc-900 text-zinc-300 border-white/8 hover:border-white/20'
                }`}
              >
                カスタム
              </button>
            </div>

            {customMode && (
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="number"
                  inputMode="numeric"
                  min={MIN_CUSTOM_TARGET}
                  max={MAX_CUSTOM_TARGET}
                  value={customInput}
                  onChange={(e) => handleCustomInputChange(e.target.value)}
                  onBlur={handleCustomInputBlur}
                  aria-label="カスタム敗北回数"
                  className="flex-1 min-h-[44px] rounded-xl bg-black border border-white/15 px-4 font-mono-tabular text-base text-white focus:outline-none focus:border-red-500"
                />
                <span className="text-xs text-zinc-400 whitespace-nowrap">
                  {MIN_CUSTOM_TARGET}〜{MAX_CUSTOM_TARGET}回
                </span>
              </div>
            )}
          </section>

          {/* Toggles */}
          <section className="space-y-1">
            <h3 className="text-sm font-semibold text-zinc-200 pb-1">
              演出・フィードバック
            </h3>
            <div className="rounded-2xl bg-zinc-900/70 border border-white/8 px-4">
              <ToggleRow
                label="振動"
                description={
                  vibrationSupported
                    ? 'タップ・警告・敗北時にバイブレーション'
                    : 'お使いのブラウザは振動APIに非対応です（自動スキップ）'
                }
                checked={settings.vibrationEnabled}
                onChange={(vibrationEnabled) =>
                  onUpdateSettings({...settings, vibrationEnabled})
                }
              />
              <ToggleRow
                label="音声"
                description="タップ音・警告音・敗北サウンドを再生"
                checked={settings.soundEnabled}
                onChange={(soundEnabled) =>
                  onUpdateSettings({...settings, soundEnabled})
                }
              />
              <ToggleRow
                label="フラッシュ"
                description="警告・敗北時の画面フラッシュ演出"
                checked={settings.flashEnabled}
                onChange={(flashEnabled) =>
                  onUpdateSettings({...settings, flashEnabled})
                }
              />
              <ToggleRow
                label="画面揺れ"
                description="警告・敗北時のシェイク演出"
                checked={settings.shakeEnabled}
                onChange={(shakeEnabled) =>
                  onUpdateSettings({...settings, shakeEnabled})
                }
              />
              <ToggleRow
                label="フェイク演出"
                description="敗北以外にもランダムで警告を表示"
                checked={settings.fakeoutEnabled}
                onChange={(fakeoutEnabled) =>
                  onUpdateSettings({...settings, fakeoutEnabled})
                }
              />
            </div>
          </section>

          {/* Fakeout frequency */}
          {settings.fakeoutEnabled && (
            <section className="space-y-2.5">
              <h3 className="text-sm font-semibold text-zinc-200">
                フェイク演出の頻度
              </h3>
              <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-zinc-900 border border-white/8">
                {FREQUENCY_OPTIONS.map((option) => {
                  const active = settings.fakeoutFrequency === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          ...settings,
                          fakeoutFrequency: option.value,
                        })
                      }
                      className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-red-600 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 pb-safe border-t border-white/8 bg-[#0d0d11] flex items-center gap-3">
          {currentTapCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onResetGame();
                onClose();
              }}
              className="min-h-[48px] px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>リセット</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            完了
          </button>
        </div>
      </div>
    </div>
  );
}
