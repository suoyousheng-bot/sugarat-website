export function rankPublishedPlays(plays) {
  const unique = new Map();
  for (const play of plays) {
    if (!/^[1-9]\d*$/.test(String(play?.id)) || !play.latestVersion || play.listed === false) continue;
    unique.set(String(play.id), play);
  }
  const rows = [...unique.values()].map(play => ({ play,
    count: Number.isSafeInteger(play.downloadCount) && play.downloadCount >= 0 ? play.downloadCount : null,
    rank: null,
  })).sort((a, b) => (b.count ?? -1) - (a.count ?? -1) || Number(a.play.id) - Number(b.play.id));
  rows.forEach((row, index) => {
    if (row.count > 0) row.rank = index && rows[index - 1].count === row.count ? rows[index - 1].rank : index + 1;
  });
  return rows;
}
