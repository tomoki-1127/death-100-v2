import {useEffect, useState} from 'react';
import {
  Activity,
  BellRing,
  Flame,
  RotateCcw,
  Skull,
  Volume2,
} from 'lucide-react';
import {DefeatEffectType} from '../types/game';

interface DefeatOverlayProps {
  effect: DefeatEffectType;
  finalTapCount: number;
  targetCount: number;
  flashEnabled: boolean;
  onRestart: () => void;
}

function getEffectSubtext(effect: DefeatEffectType): string {
  switch (effect) {
    case 'EXPLOSION':
      return '大爆発 · 起爆スイッチを踏んだ';
    case 'ALARM':
      return '警報作動 · 完全にアウト';
    case 'HEART ATTACK':
      return '心停止 · 限界を超えた';
    case 'SCREAM':
      return '絶叫 · 運命のカウントに到達';
    case 'DEATH':
      return '死神降臨 · あなたが敗者です';
  }
}

function EffectIcon({effect}: {effect: DefeatEffectType}) {
  switch (effect) {
    case 'EXPLOSION':
      return <Flame className="w-10 h-10 text-red-500" />;
    case 'ALARM':
      return <BellRing className="w-10 h-10 text-red-500" />;
    case 'HEART ATTACK':
      return <Activity className="w-10 h-10 text-red-500" />;
    case 'SCREAM':
      return <Volume2 className="w-10 h-10 text-red-500" />;
    case 'DEATH':
      return <Skull className="w-10 h-10 text-red-500" />;
  }
}

export function DefeatOverlay({
  effect,
  finalTapCount,
  targetCount,
  flashEnabled,
  onRestart,
}: DefeatOverlayProps) {
  const [canRestart, setCanRestart] = useState(false);
  const [flashPhase, setFlashPhase] = useState(flashEnabled);

  useEffect(() => {
    const unlockTimer = window.setTimeout(() => {
      setCanRestart(true);
    }, 800);

    let flashTimer: number | undefined;
    if (flashEnabled) {
      flashTimer = window.setTimeout(() => {
        setFlashPhase(false);
      }, 420);
    }

    return () => {
      window.clearTimeout(unlockTimer);
      if (flashTimer) window.clearTimeout(flashTimer);
    };
  }, [flashEnabled]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="defeat-heading"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between px-6 pt-safe pb-safe bg-[#090203]/96 backdrop-blur-md overflow-hidden"
    >
      {/* Initial full-screen white/red blast flash */}
      {flashPhase && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-red-500/85"
        />
      )}

      {/* Effect-specific background choreography */}
      {effect === 'EXPLOSION' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="absolute w-72 h-72 rounded-full border-4 border-red-500/80 animate-blast-ring" />
          <span
            className="absolute w-72 h-72 rounded-full border-2 border-orange-500/70 animate-blast-ring"
            style={{animationDelay: '120ms'}}
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.45)_0%,rgba(9,2,3,0)_68%)]" />
        </div>
      )}

      {effect === 'ALARM' && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-red-600/20 animate-alarm-strobe" />
          <div className="absolute top-0 inset-x-0 h-3 bg-red-600 animate-alarm-strobe" />
          <div className="absolute bottom-0 inset-x-0 h-3 bg-red-600 animate-alarm-strobe" />
        </div>
      )}

      {effect === 'HEART ATTACK' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-50"
        >
          <svg
            viewBox="0 0 600 140"
            className="w-full max-w-2xl h-36"
            fill="none"
          >
            <path
              d="M0 70 L90 70 L110 30 L130 115 L150 20 L170 95 L190 70 L250 70 L265 40 L280 105 L295 35 L310 70 L600 70"
              stroke="#ef4444"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-ecg-draw"
            />
          </svg>
        </div>
      )}

      {effect === 'SCREAM' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.38)_0%,transparent_72%)] animate-glitch-jitter" />
        </div>
      )}

      {effect === 'DEATH' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(153,27,27,0.42)_0%,rgba(5,2,3,0.95)_75%)]"
        />
      )}

      {/* Top spacer / effect badge */}
      <div className="relative z-10 pt-6 text-center">
        <p className="font-mono-tabular text-xs tracking-[0.28em] text-red-400">
          {effect}
        </p>
      </div>

      {/* Center hero defeat reveal */}
      <div
        className={`relative z-10 flex flex-col items-center text-center max-w-md w-full space-y-5 ${
          effect === 'SCREAM' ? 'animate-glitch-jitter' : ''
        }`}
      >
        <div className="w-20 h-20 rounded-full bg-red-950/70 border border-red-500/40 flex items-center justify-center shadow-[0_0_45px_rgba(220,38,38,0.45)]">
          <EffectIcon effect={effect} />
        </div>

        <div className="space-y-2">
          <h1
            id="defeat-heading"
            className="font-display text-6xl sm:text-7xl font-bold tracking-[0.06em] text-white drop-shadow-[0_0_32px_rgba(239,68,68,0.85)]"
            style={{textWrap: 'balance'}}
          >
            YOU ARE DEAD
          </h1>
          <p className="text-sm sm:text-base font-medium text-red-200/90">
            {getEffectSubtext(effect)}
          </p>
        </div>

        <div className="w-full max-w-xs rounded-2xl bg-black/70 border border-red-900/50 px-5 py-4 space-y-1">
          <p className="text-xs text-zinc-400">最終カウント</p>
          <p className="font-mono-tabular text-3xl font-bold text-red-500">
            {finalTapCount}{' '}
            <span className="text-base font-normal text-zinc-500">
              / {targetCount}
            </span>
          </p>
        </div>
      </div>

      {/* Bottom primary restart CTA */}
      <div className="relative z-10 w-full max-w-sm pb-6">
        <button
          type="button"
          disabled={!canRestart}
          onClick={onRestart}
          className="w-full min-h-[54px] rounded-2xl bg-red-600 hover:bg-red-500 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold text-base tracking-wide flex items-center justify-center gap-2.5 shadow-[0_10px_30px_rgba(220,38,38,0.4)] transition-all cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          <span>{canRestart ? 'もう一度プレイ' : '待機中...'}</span>
        </button>
      </div>
    </div>
  );
}
