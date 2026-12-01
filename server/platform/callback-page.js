/** Self-contained account result pages; no callback parameters, credentials or remote assets enter the document. */

const copy = {
  success: { title: 'Signed in successfully', eyebrow: 'ACCOUNT CONNECTED', message: 'Your account is connected. Ready to keep creating.',
    instruction: 'Return to Sugarat to continue.', closeHint: 'You can safely close this tab.', mark: '✓' },
  failure: { title: 'Sign-in incomplete', eyebrow: 'TRY AGAIN', message: 'We could not finish connecting your account.',
    instruction: 'Return to Sugarat and try signing in again.', closeHint: 'Please start a new sign-in instead of refreshing this tab.', mark: '!' },
  invalid: { title: 'This sign-in link has expired', eyebrow: 'START AGAIN', message: 'Start a new sign-in from Sugarat.',
    instruction: 'Return to Sugarat and try signing in again.', closeHint: 'Please start a new sign-in instead of refreshing this tab.', mark: '!' },
}

export const callbackPageHeaders = {
  'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 
  'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
}

export function callbackPage(outcome) {
  const text = copy[outcome];
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><title>${text.title} · Sugarat</title>
<style>
:root{color-scheme:dark;--bg:#1b1530;--panel:#29203f;--ink:#fff4d6;--muted:#c3b7d6;--line:#9b7d9e;--accent:#f08a4b;--yellow:#f7c948}
*{box-sizing:border-box}body{margin:0;min-height:100svh;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font:400 15px/1.7 ui-monospace,monospace;background-image:linear-gradient(#ffffff04 1px,transparent 1px),linear-gradient(90deg,#ffffff04 1px,transparent 1px);background-size:28px 28px}
header{display:flex;align-items:center;gap:12px;padding:24px 32px;border-top:4px solid var(--accent);border-bottom:1px solid #ffffff15}header strong{font-size:20px;font-weight:500;letter-spacing:2px}.brand-pixel{width:18px;height:18px;background:var(--yellow);box-shadow:6px 6px 0 var(--accent)}header span:last-child{margin-left:auto;color:var(--muted);font-size:12px;letter-spacing:2px}
main{width:100%;max-width:648px;padding:56px 24px;margin:auto}.window{border:2px solid var(--line);background:var(--panel);box-shadow:8px 8px 0 #100b20}.window-bar{display:flex;align-items:center;gap:7px;padding:12px 18px;border-bottom:2px solid var(--line);font-size:11px;letter-spacing:2px;color:var(--muted)}.dot{width:6px;height:6px;background:var(--accent)}.window-bar span:last-child{margin-left:auto;color:var(--yellow)}.content{padding:44px 28px 36px;text-align:center}.badge{display:grid;place-items:center;width:66px;height:66px;margin:0 auto 24px;border:2px solid var(--yellow);box-shadow:5px 5px 0 #100b20;background:#3a2c44;color:var(--yellow);font-size:36px}.eyebrow{margin:0;color:var(--yellow);font-size:12px;letter-spacing:3px}h1{margin:10px 0;font-size:30px;line-height:1.35;font-weight:500;letter-spacing:2px}.message{margin:0;color:var(--muted)}.return{margin:32px 0 0;padding:18px 12px;border:1px solid #9b7d9e80;background:#1b1530}.return p{margin:0}.return small{display:block;margin-top:6px;color:var(--muted);font-size:12px}.footer{margin:24px 0 0;color:var(--muted);text-align:center;font-size:12px;letter-spacing:1px}footer{text-align:center;padding:20px;color:var(--muted);font-size:11px;letter-spacing:2px}
@media(max-width:480px){header{padding:18px 20px}header span:last-child{font-size:10px;letter-spacing:0}main{padding:40px 20px}.content{padding:32px 18px}h1{font-size:28px}.window-bar{padding:10px 12px;letter-spacing:1px}}
</style></head><body><header><i class="brand-pixel" aria-hidden="true"></i><strong>Sugarat</strong></header>
<main><section class="window" aria-label="Sugarat account"><div class="window-bar"><i class="dot" aria-hidden="true"></i>SUGARAT ACCOUNT<span>◆</span></div><div class="content"><div class="badge" aria-hidden="true">${text.mark}</div><p class="eyebrow">${text.eyebrow}</p><h1>${text.title}</h1><p class="message">${text.message}</p><div class="return"><p>${text.instruction}</p><a href="/#/play/mine" style="color:var(--ink)">Open My Plays</a><small>${text.closeHint}</small></div></div></section><p class="footer">Turn hardware ideas into shareable plays</p></main><footer>SUGARAT / DEOTALAND</footer></body></html>`
}
