export function useHaptics() {
  function tap() {
    if (navigator.vibrate) navigator.vibrate(8)
  }
  function success() {
    if (navigator.vibrate) navigator.vibrate([8, 40, 12])
  }
  return { tap, success }
}
