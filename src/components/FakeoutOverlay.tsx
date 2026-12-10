import {AlertTriangle} from 'lucide-react';
import {FakeoutLabel} from '../types/game';

interface FakeoutOverlayProps {
  active: boolean;
  label: FakeoutLabel;
  flashEnabled: boolean;
}

export function FakeoutOverlay({
  active,
  label,
  flashEnabled,
}: FakeoutOverlayProps) {
  if (!active) return null;

  return (
    <div
      aria-live="assertive"
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
    >
      {/* Brief crimson flash layer */}
      {flashEnabled && (
        <div className="absolute inset-0 bg-red-600/35 animate-alarm-strobe" />
      )}

      {/* Top and bottom hazard bars */}
      <div className="absolute top-0 inset-x-0 h-2 bg-red-600" />
      <div className="absolute bottom-0 inset-x-0 h-2 bg-red-600" />

      {/* Crisp warning banner (non-blocking so players can keep tapping) */}
      <div className="relative mx-4 px-8 py-5 rounded-2xl bg-black/90 border-2 border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.65)] flex flex-col items-center gap-1.5 text-center">
        <div className="flex items-center gap-2.5 text-red-500">
          <AlertTriangle className="w-7 h-7 shrink-0" />
          <span className="font-display text-4xl sm:text-5xl font-bold tracking-[0.14em] text-red-500">
            {label}
          </span>
          <AlertTriangle className="w-7 h-7 shrink-0" />
        </div>
        <p className="text-xs font-medium tracking-wider text-zinc-200">
          まだセーフ · タップを続けろ
        </p>
      </div>
    </div>
  );
}
