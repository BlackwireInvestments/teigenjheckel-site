// GET /api/videos - newest full videos (no Shorts) from both Teigen J. Heckel YouTube channels, newest first.
// The page keeps its built-in videos if this can't reach YouTube.
const LISTS = ['UULFTDOhVpf1My0Vgkaim512FQ', 'UULF04Ohmv28pH5mkSqwBKfRvA']; // @TeigenJHeckelOffical, @teigenjheckel
const SINCE = '2026-11-01'; // skips the older videos from before the flipping content
const text = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const pick = (s, re) => (s.match(re) || [])[1] || '';

function parse(xml) {
  return xml.split('<entry>').slice(1).map(e => ({
    id: pick(e, /<yt:videoId>([\w-]{11})<\/yt:videoId>/),
    title: text(pick(e, /<title>([^<]*)<\/title>/)).trim(),
    date: pick(e, /<published>([^<]*)<\/published>/),
  })).filter(v => v.id && /[a-z0-9]/i.test(v.title) && v.date >= SINCE);
}

function merge(lists) {
  const seen = new Set();
  // The bigger channel is first, so when both have the same video, its copy is the one kept.
  return lists.flat().filter(v => { const k = v.title.toLowerCase().replace(/[^a-z0-9]/g, ''); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
}

module.exports = async (req, res) => {
  const key = process.env.YOUTUBE_API_KEY; // optional: YouTube's official connection, used instead of the public feed
  const got = await Promise.allSettled(LISTS.map(async id => {
    if (key) {
      const r = await fetch('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=15&playlistId=' + id, { headers: { 'X-Goog-Api-Key': key }, signal: AbortSignal.timeout(6000) });
      if (!r.ok) throw new Error('YouTube API ' + r.status);
      return ((await r.json()).items || []).map(i => ({ id: i.contentDetails.videoId, title: i.snippet.title.trim(), date: i.contentDetails.videoPublishedAt || '' }))
        .filter(v => /[a-z0-9]/i.test(v.title) && v.date >= SINCE);
    }
    const r = await fetch('https://www.youtube.com/feeds/videos.xml?playlist_id=' + id, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error('YouTube ' + r.status);
    return parse(await r.text());
  }));
  // Both channels have to answer, so one missing channel never gets saved as the full list.
  if (got.some(g => g.status !== 'fulfilled')) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ videos: [], error: got.map(g => (g.reason ? String(g.reason.message) : 'ok')) });
    return;
  }
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=604800, stale-if-error=604800');
  res.status(200).json({ videos: merge(got.map(g => g.value)) });
};
module.exports.parse = parse; module.exports.merge = merge;
