export const creatorPlatforms = { youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', douyin: '抖音', github: 'GitHub', facebook: 'Facebook', reddit: 'Reddit', x: 'X / Twitter', website: 'Website' };

export function checkedCreatorLinks(rows = []) {
  if (!Array.isArray(rows) || rows.length > 3) throw new Error('Add up to 3 creator links.');
  const links = [];
  for (const row of rows) {
    const content = row?.url ?? '';
    if (typeof content !== 'string') throw new Error('Enter creator links as text.');
    const url = content.trim();
    if (!url) continue;
    if (url.length > 500) throw new Error('Enter up to 500 characters per creator link.');
    const platform = typeof row.platform === 'string' && Object.hasOwn(creatorPlatforms, row.platform) ? row.platform : 'website';
    links.push({ platform, url });
  }
  return links;
}

/** A companion page must be a public HTTPS address without embedded credentials. */
export function checkedCompanionUrl(value) {
  if (value == null) return null;
  const invalid = () => new Error('Enter a valid HTTPS companion website URL.');
  if (typeof value !== 'string' || value.trim().length > 500) throw invalid();
  const input = value.trim();
  if (!/^https:\/\//i.test(input)) throw invalid();
  let url;
  try { url = new URL(input); } catch { throw invalid(); }
  if (url.username || url.password || !url.hostname.includes('.') || url.href.length > 500) throw invalid();
  return url.href;
}

/** A used integer version code stays reserved, including rejected and private releases. */
export const versionCodeInUse = (rows, code) => rows.some(row => row.version_code === code);
export const duplicateVersionMessage = version => `This play already has version ${version}. Rejected versions are retained. Increase the embedded version, rebuild, and select the new BIN.`;
