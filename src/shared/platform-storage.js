/** Platform storage origins shared by upload grants and browser file transfers. */
const hosts = new Set(['draft-user.s3.us-east-2.amazonaws.com', 'bot.sugarat.ai', 'pub-e9213ff7ca1945e29da8264df7d7b5df.r2.dev', '48badfe5cd1e197e14f288aa45ef8b04.r2.cloudflarestorage.com']);
/** Accept both AWS addressing forms for the platform bucket without changing signed URLs. */
export function trustedPlatformStorage(url) {
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
  return hosts.has(url.hostname) || url.hostname === 's3.us-east-2.amazonaws.com' && url.pathname.startsWith('/draft-user/') && url.pathname.length > '/draft-user/'.length;
}

/** Public catalog covers only. Signed links and other platform files stay on the direct path. */
export function publicPlatformCover(url) {
  if (!trustedPlatformStorage(url) || url.search || url.hash) return false;
  const path = url.hostname === 's3.us-east-2.amazonaws.com' ? url.pathname.slice('/draft-user'.length) : url.pathname;
  return path.startsWith('/bot/products/covers/') && !/%(?:25|2f|5c)/iu.test(path)
    && /\.(?:jpe?g|png|webp|gif|avif)$/iu.test(path);
}

export const maxPlatformCoverBytes = 4 * 1024 * 1024;
