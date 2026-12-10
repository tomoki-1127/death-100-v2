import {useCallback, useRef, useState} from 'react';

interface Ripple {
  id: number;
}

interface TapButtonProps {
  disabled: boolean;
  isDangerFlash: boolean;
  onTap: () => void;
}

export function TapButton({disabled, isDangerFlash, onTap}: TapButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextRippleId = useRef(0);
  const lastPointerTapRef = useRef(0);

  const triggerPressVisual = useCallback(() => {
    setIsPressed(true);
    const id = ++nextRippleId.current;
    setRipples((prev) => [...prev.slice(-3), {id}]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 460);
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (disabled) return;
      // Only primary pointer button for mouse; all touch pointers allowed
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      lastPointerTapRef.current = Date.now();
      triggerPressVisual();
      onTap();
    },
    [disabled, onTap, triggerPressVisual],
  );

  const handlePointerUpOrCancel = useCallback(() => {
    setIsPressed(false);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (e.repeat) return;
        triggerPressVisual();
        onTap();
      }
    },
    [disabled, onTap, triggerPressVisual],
  );

  const handleKeyUp = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === ' ' || e.key === 'Enter') {
        setIsPressed(false);
      }
    },
    [],
  );

  // Fallback for assistive click activation not preceded by pointerdown
  const handleClick = useCallback(() => {
    if (disabled) return;
    if (Date.now() - lastPointerTapRef.current < 400) return;
    triggerPressVisual();
    onTap();
  }, [disabled, onTap, triggerPressVisual]);

  return (
    <div className="relative flex items-center justify-center select-none">
      {/* Expanding shockwave ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="pointer-events-none absolute w-[264px] h-[264px] sm:w-[296px] sm:h-[296px] rounded-full border-2 border-red-500/70 animate-tap-ripple"
        />
      ))}

      {/* Outer precision housing ring */}
      <div
        className={`relative flex items-center justify-center w-[264px] h-[264px] sm:w-[296px] sm:h-[296px] rounded-full p-4 transition-colors duration-150 ${
          isDangerFlash
            ? 'bg-red-950/60 shadow-[0_0_80px_rgba(220,38,38,0.55)]'
            : 'bg-[#101014] shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_60px_rgba(220,38,38,0.12)]'
        } border border-white/10`}
      >
        {/* Subtle cardinal tick marks on housing */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-full border border-red-500/20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 w-0.5 h-2.5 bg-red-600/70 rounded-full"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 w-0.5 h-2.5 bg-red-600/70 rounded-full"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-0.5 w-2.5 bg-red-600/70 rounded-full"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-0.5 w-2.5 bg-red-600/70 rounded-full"
        />

        {/* Recessed socket well */}
        <div className="w-full h-full rounded-full bg-[#050507] p-2.5 shadow-[inset_0_8px_18px_rgba(0,0,0,0.95)] border border-white/5 flex items-center justify-center">
          {/* Physical tactile TAP cap */}
          <button
            type="button"
            disabled={disabled}
            aria-label="TAP"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUpOrCancel}
            onPointerLeave={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onClick={handleClick}
            className={`group relative w-full h-full rounded-full flex flex-col items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-4 focus-visible:ring-offset-[#060608] transition-transform duration-75 ease-out will-change-transform ${
              isPressed
                ? 'translate-y-[5px] scale-[0.955] shadow-[0_2px_0_#450a0a,inset_0_6px_18px_rgba(0,0,0,0.75),0_0_40px_rgba(239,68,68,0.45)]'
                : 'translate-y-0 scale-100 shadow-[0_10px_0_#450a0a,0_16px_32px_rgba(0,0,0,0.9),inset_0_2px_6px_rgba(255,255,255,0.18),0_0_32px_rgba(220,38,38,0.28)]'
            } bg-gradient-to-b from-[#dc2626] via-[#b91c1c] to-[#7f1d1d] border border-red-400/30 disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {/* Inner bevel ring */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-full border border-white/15"
            />

            {/* Primary TAP label */}
            <span className="font-display text-5xl sm:text-6xl font-bold tracking-[0.14em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] pl-[0.14em]">
              TAP
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
