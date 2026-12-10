export function canVibrate(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  );
}

export function triggerTapVibration(enabled: boolean): void {
  if (!enabled || !canVibrate()) return;
  try {
    navigator.vibrate(24);
  } catch {
    // Ignore unsupported platform vibration errors
  }
}

export function triggerFakeoutVibration(enabled: boolean): void {
  if (!enabled || !canVibrate()) return;
  try {
    navigator.vibrate([70, 40, 90]);
  } catch {
    // Ignore unsupported platform vibration errors
  }
}

export function triggerDefeatVibration(enabled: boolean): void {
  if (!enabled || !canVibrate()) return;
  try {
    navigator.vibrate([500, 70, 450, 70, 700]);
  } catch {
    // Ignore unsupported platform vibration errors
  }
}
