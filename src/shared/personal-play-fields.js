/** Field values and validation matching the Sugarat IDE personal-play editor. */
export const creatorPlatforms = { youtube: ['youtube.com'], instagram: ['instagram.com'], tiktok: ['tiktok.com'], github: ['github.com'], facebook: ['facebook.com'], reddit: ['reddit.com'], x: ['x.com', 'twitter.com'], website: [] };
export function checkedCreatorLinks(rows = []) {
  if (!Array.isArray(rows) || rows.length > 3) throw new Error('Add up to 3 creator links.');
  const links = rows.filter(row => row?.platform || row?.url).map(row => {
    if (!Object.hasOwn(creatorPlatforms, row.platform) || typeof row.url !== 'string') throw new Error('Choose a platform and enter its URL.');
    let value = row.url.trim();
    if (value && !/^(?:[a-z][a-z\d+.-]*:|[/\\])/iu.test(value)) value = 'https://' + value;
    let url; try { url = new URL(value); } catch { throw new Error('Enter a valid HTTPS creator URL.'); }
    const hosts = creatorPlatforms[row.platform], host = url.hostname.replace(/^www\./u, '');
    if (value.length > 500 || url.protocol !== 'https:' || url.username || url.password || url.port || !url.hostname.includes('.') || hosts.length && (!hosts.includes(host) || url.pathname === '/')) throw new Error('Use the selected platform’s HTTPS profile URL (up to 500 characters).');
    return { platform: row.platform, url: value };
  });
  if (new Set(links.map(row => row.platform)).size !== links.length) throw new Error('Use each creator platform only once.');
  return links;
}
