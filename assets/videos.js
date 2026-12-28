// Swaps in the newest videos from both YouTube channels. If that fails, the ones already on the page stay.
(async () => {
  const box = document.querySelector('.videos');
  if (!box) return;
  try {
    const r = await fetch('/api/videos', { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return;
    const list = ((await r.json()).videos || []).slice(0, 2);
    if (list.length < 2) return;
    box.replaceChildren(...list.map(v => {
      const a = document.createElement('a'), t = document.createElement('div'), i = new Image(1280, 720), h = document.createElement('h3'), p = document.createElement('p');
      a.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id);
      t.className = 'thumb'; i.alt = ''; i.loading = 'lazy';
      const small = () => { i.onload = i.onerror = null; i.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg'; };
      i.onerror = small; i.onload = () => { if (i.naturalWidth < 200) small(); };
      i.src = 'https://i.ytimg.com/vi/' + v.id + '/maxresdefault.jpg';
      h.textContent = v.title;
      p.textContent = new Date(v.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      t.append(i); a.append(t, h, p);
      return a;
    }));
  } catch (e) {}
})();
