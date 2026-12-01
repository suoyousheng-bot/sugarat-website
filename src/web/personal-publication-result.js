/** One account-scoped upload result retained until its personal library is mounted. */
let pending = null;
/** Publish only after the platform confirms the firmware record. */
export function recordUploadedPlay(result) {
  pending = result;
  window.dispatchEvent(new Event('sugarat:plays-changed'));
}
/** Consume a result once; account changes discard it instead of exposing another account’s work. */
export function takeUploadedPlay(account) {
  const result = pending; pending = null;
  return result?.account === account ? result : null;
}
