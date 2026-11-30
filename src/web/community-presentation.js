const attributionHeadings = {
  32: /^## Apache-2\.0 license[ \t]*\r?$/m,
  41: /^## License and notices[ \t]*\r?$/m,
};

export function playAbout(play) {
  const content = play.content || '';
  // These two published descriptions append their upstream license and notices in full.
  const heading = attributionHeadings[play.id];
  const start = heading?.exec(content)?.index;
  if (start === undefined) return { content, notice: '' };
  const original = play.raw?.extra_info?.play?.content;
  const originalStart = heading.exec(original ?? '')?.index;
  const notice = originalStart === undefined ? content.slice(start) : original.slice(originalStart);
  if (!/sd[\s_-]*goods|[谷穀][ \t]*[仓倉]/i.test(notice)) return { content, notice: '' };
  return { content: content.slice(0, start).trimEnd(), notice };
}

export function playSourcePath(url) {
  return url
    .replace(/^https:\/\/github\.com\/suoyousheng-bot\/sugarat-sdgoods(?=[/?#]|$)/i, '/sources/sugarat')
    .replace(/^https:\/\/github\.com\/SDGOODS\/SDGOODS-ESP32S3\/?(?=[?#]|$)/i, '/sources/upstream-platform');
}
