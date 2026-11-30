import { execFileSync } from 'node:child_process';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

export function buildRedesignIntegration(output) {
  return build({
    entryPoints: [fileURLToPath(new URL('../src/web/redesign-preview.js', import.meta.url))],
    bundle: true, format: 'iife', platform: 'browser', target: 'es2022', outdir: output,
    legalComments: 'linked',
  });
}

export async function prepareRedesign(archive, assets) {
  execFileSync('unzip', ['-oq', archive, 'dist/client/*', '-x', 'dist/client/_official-downloads/*', 'dist/client/_next/*', '-d', assets]);
  const root = join(assets, 'dist/client');
  const original = execFileSync('unzip', ['-p', archive, 'public/index.html'], { encoding: 'utf8' });
  const script = '<script defer src="/heart-play.js?v=34"></script>';
  if (!original.includes(script)) throw new Error('The design archive has an unexpected Play entry.');
  const app = '<script defer src="/app.js?v=33"></script>';
  if (!original.includes(app)) throw new Error('The design archive has an unexpected storefront entry.');
  const liveShell = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const supportLauncher = liveShell.match(/<a\b[^>]*\bid="support-chat"[^>]*>[\s\S]*?<\/a>/)?.[0];
  const supportAssets = liveShell.match(/<(?:link|script)\b[^>]*(?:href|src)="\/support-chat\.(?:css|js)(?:\?[^"]*)?"[^>]*>(?:<\/script>)?/g);
  if (!supportLauncher || supportAssets?.length !== 2) throw new Error('The storefront support chat integration is missing.');
  const html = original.replace(script, '<link rel="stylesheet" href="/developers.css"><link rel="stylesheet" href="/redesign-preview.css">')
    .replace(app, '<script defer src="/redesign-preview.js"></script>' + app + supportAssets.join('\n'))
    .replace('/heart-partners.js?v=32', '/heart-partners.js?v=33')
    .replace('/heart-shop.js?v=34', '/heart-shop.js?v=35')
    .replace('/edition-intake.js?v=28', '/edition-intake.js?v=29')
    .replace('</body>', supportLauncher + '\n</body>');
  await writeFile(join(root, 'index.html'), html);
  await copyFile(new URL('../redesign-input/play-bubbles.js', import.meta.url), join(root, 'play-bubbles.js'));
  await copyFile(new URL('../public/heart-shop.js', import.meta.url), join(root, 'heart-shop.js'));
  const corsageScriptPath = join(root, 'digital-corsage/corsage.js');
  const corsageScript = await readFile(corsageScriptPath, 'utf8');
  const corsageTopic = "const payload = { topic: 'support',";
  if (!corsageScript.includes(corsageTopic)) throw new Error('The design archive has an unexpected corsage inquiry form.');
  await writeFile(corsageScriptPath, corsageScript.replace(corsageTopic, "const payload = { topic: 'quote',"));
  const corsagePagePath = join(root, 'digital-corsage/index.html');
  const corsagePage = await readFile(corsagePagePath, 'utf8');
  await writeFile(corsagePagePath, corsagePage.replace('/digital-corsage/corsage.js?v=30', '/digital-corsage/corsage.js?v=31')
    .replace('<div class="cs-actions"><button type="submit"', '<p class="cs-service">Your email and design details, including any attached photo, are sent to our support inbox to respond to your request.</p><div class="cs-actions"><button type="submit"'));
  const communityScriptPath = join(root, 'ecosystem.js');
  const communityScript = await readFile(communityScriptPath, 'utf8');
  await writeFile(communityScriptPath, communityScript.replace(
    'https://sugarat.ai/#/community?section=ide-download', '#/community?section=ide-download',
  ));
  const partnersPath = join(root, 'heart-partners.js');
  const partnersScript = await readFile(partnersPath, 'utf8');
  const partnershipTopic = "'<input type=\"hidden\" name=\"topic\" value=\"collaboration\">'";
  if (!partnersScript.includes(partnershipTopic)) throw new Error('The design archive has an unexpected partnership form.');
  await writeFile(partnersPath, partnersScript.replace(partnershipTopic,
    "'<input type=\"hidden\" name=\"topic\" value=\"partnership-' + key + '\">'"));
  const intakePath = join(root, 'edition-intake.js');
  const intakeScript = await readFile(intakePath, 'utf8');
  const exportLabel = '[topics[data.topic],';
  if (!intakeScript.includes(exportLabel)) throw new Error('The design archive has an unexpected inquiry export.');
  await writeFile(intakePath, intakeScript.replace(exportLabel, "[topics[data.topic] || 'Partnership application',"));
  const deviceScriptPath = join(root, 'my-button.js');
  const deviceScript = await readFile(deviceScriptPath, 'utf8');
  const publishedPlaysLink = 'href="${platform}community.html"';
  const setupGuideLink = 'href="${platform}getting-started.html"';
  if (![publishedPlaysLink, setupGuideLink].every(link => deviceScript.includes(link))) throw new Error('The design archive has unexpected My Device links.');
  await writeFile(deviceScriptPath, deviceScript
    .replace(publishedPlaysLink, 'href="#/play"')
    .replace(setupGuideLink, 'href="/playground/getting-started.html"')
    .replace('The setup guide opens on sugarat.ai. Your browser supports USB setup.', 'Your browser supports USB setup.'));
  await buildRedesignIntegration(root);
  return root;
}
