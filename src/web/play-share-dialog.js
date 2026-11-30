import { coverUrl, esc } from './community-client.js';
import { playShareUrl, renderPlaySharePoster } from './play-share-poster.ts';

const en = {
  button: 'Share', title: 'Share play', close: 'Close share preview', language: 'Poster language',
  communityLabel: 'Play Community', scanLabel: 'Scan to view this play', coverNote: 'Cover illustration', coverUnavailable: 'Cover unavailable',
  alt: title => `${title} share poster`, preparing: 'Preparing poster', failed: 'Couldn’t generate the poster. Try again.', retry: 'Try again',
  copy: 'Copy link', copied: 'Link copied', copyFailed: 'Copy the link manually',
  image: 'Share image', imageFailed: 'Couldn’t share the image. Download the poster to share it.', download: 'Download poster',
};
const zh = {
  button: '分享', title: '分享玩法', close: '关闭分享预览', language: '海报语言',
  communityLabel: '玩法社区', scanLabel: '扫码查看玩法', coverNote: '封面为示意图', coverUnavailable: '封面暂不可用',
  alt: title => `${title} 分享海报`, preparing: '正在生成海报', failed: '海报生成失败，请重试', retry: '重试',
  copy: '复制链接', copied: '已复制链接', copyFailed: '请手动复制链接',
  image: '分享图片', imageFailed: '无法分享图片，请下载海报后分享', download: '下载海报',
};
export const playShareLabels = language => /^zh(?:-|$)/i.test(language) ? zh : en;

export function openPlayShare(play, modal) {
  const labels = playShareLabels(document.documentElement.lang);
  const url = playShareUrl(play.id);
  const imageUrl = coverUrl(play) || null;
  const original = imageUrl ? new URL(imageUrl, location.href) : null;
  const fallbackCoverUrl = original?.hostname === 'draft-user.s3.us-east-2.amazonaws.com' && original.pathname.startsWith('/bot/products/covers/')
    ? `https://dcts99982ui0s.cloudfront.net${original.pathname}${original.search}` : null;
  const dialog = modal(`<div class="live-share-body">
    <header><h2>${esc(labels.title)}</h2><p>${esc(play.title)}</p>
      <label class="live-share-language">${esc(labels.language)} <span class="live-share-language-field"><select data-share-language>
        <option value="en" lang="en">English</option><option value="zh" lang="zh-CN">简体中文</option>
      </select></span></label>
    </header>
    <div class="live-share-stage" aria-busy="true">
      <p data-share-preparing role="status">${esc(labels.preparing)}</p>
      <div data-share-failure hidden><p role="alert">${esc(labels.failed)}</p><button type="button" class="dev-button dev-border" data-share-retry>${esc(labels.retry)}</button></div>
      <img data-share-preview width="1080" height="1440" alt="${esc(labels.alt(play.title))}" hidden>
    </div>
    <footer>
      <div class="live-share-actions">
        <button type="button" class="dev-button dev-border" data-share-copy>${esc(labels.copy)}</button>
        <button type="button" class="dev-button dev-border" data-share-image hidden>${esc(labels.image)}</button>
        <button type="button" class="dev-button dev-dark" data-share-download disabled>${esc(labels.download)}</button>
      </div>
      <p class="live-share-status" data-share-status role="status"></p>
    </footer>
  </div>`, 'live-share-dialog', { title: labels.title, close: labels.close });
  const stage = dialog.querySelector('.live-share-stage'), preview = dialog.querySelector('[data-share-preview]');
  const preparing = dialog.querySelector('[data-share-preparing]'), failure = dialog.querySelector('[data-share-failure]');
  const download = dialog.querySelector('[data-share-download]'), share = dialog.querySelector('[data-share-image]');
  const status = dialog.querySelector('[data-share-status]');
  const language = dialog.querySelector('[data-share-language]');
  language.value = labels === zh ? 'zh' : 'en';
  let operation, file, src;
  function clearPoster() {
    if (src) URL.revokeObjectURL(src);
    src = file = undefined;
    preview.removeAttribute('src');
    preview.hidden = true;
    download.disabled = true;
    share.hidden = true;
  }
  dialog.addEventListener('close', () => {
    operation?.abort();
    clearPoster();
  }, { once: true });

  async function prepare() {
    operation?.abort();
    const controller = new AbortController();
    operation = controller;
    clearPoster();
    status.replaceChildren();
    const { communityLabel, scanLabel, coverNote, coverUnavailable } = playShareLabels(language.value);
    stage.setAttribute('aria-busy', 'true');
    preparing.hidden = false;
    failure.hidden = true;
    try {
      const blob = await renderPlaySharePoster({
        title: play.title, summary: play.summary, hardware: play.compatibleDevices.map(device => device.name).join(' / '),
        coverUrl: imageUrl, fallbackCoverUrl, url, communityLabel, scanLabel, coverNote, coverUnavailable,
      }, controller.signal);
      if (!dialog.open || controller.signal.aborted) return;
      file = new File([blob], `sugarat-play-${play.id}.png`, { type: 'image/png' });
      src = URL.createObjectURL(file);
      preview.src = src;
      preview.hidden = false;
      download.disabled = false;
      share.hidden = !(typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] }));
    } catch (_error) {
      if (dialog.open && !controller.signal.aborted) failure.hidden = false;
    } finally {
      if (!controller.signal.aborted) {
        stage.setAttribute('aria-busy', 'false');
        preparing.hidden = true;
      }
    }
  }

  language.addEventListener('change', () => void prepare());
  dialog.querySelector('[data-share-retry]').onclick = () => void prepare();
  dialog.querySelector('[data-share-copy]').onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = labels.copied;
    } catch (_error) {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = url;
      status.replaceChildren(labels.copyFailed + ' ', link);
    }
  };
  download.onclick = () => {
    if (!src || !file) return;
    const link = document.createElement('a');
    link.href = src;
    link.download = file.name;
    link.click();
  };
  share.onclick = async () => {
    if (!file) return;
    status.textContent = '';
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = labels.imageFailed;
    }
  };
  void prepare();
}
